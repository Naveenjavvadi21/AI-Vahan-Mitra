"""
Authentication, Cloudflare Turnstile Verification, and Real Email OTP Service.
Supports:
  - Cloudflare Turnstile bot-verification (https://challenges.cloudflare.com/turnstile/v0/siteverify)
  - Real Email OTP delivery via:
      1. Cloudflare Email Worker (CLOUDFLARE_OTP_WORKER_URL)
      2. Resend Email API (RESEND_API_KEY)
      3. Standard SMTP / Gmail App Password (SMTP_HOST, SMTP_USER, SMTP_PASS)
  - Password hashing via Werkzeug PBKDF2/scrypt
  - Persistent user storage in backend/data/users.json (git-ignored)
"""

import json
import os
import re
import secrets
import smtplib
import threading
import time
from email.message import EmailMessage
import requests
from werkzeug.security import generate_password_hash, check_password_hash

try:
    from dotenv import load_dotenv
    _ENV_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))
    load_dotenv(_ENV_PATH, override=False)
except ImportError:
    _ENV_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))

_DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data"))
_USERS_FILE = os.path.join(_DATA_DIR, "users.json")

# Cloudflare's official Always-Pass testing keys used ONLY if production keys are not provided
CF_TEST_SITE_KEY = "1x00000000000000000000AA"
CF_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA"

AUTH_CONFIG = {
    "turnstile_site_key": os.environ.get("CLOUDFLARE_TURNSTILE_SITE_KEY", "").strip() or CF_TEST_SITE_KEY,
    "turnstile_secret_key": os.environ.get("CLOUDFLARE_TURNSTILE_SECRET_KEY", "").strip() or CF_TEST_SECRET_KEY,
    "cf_worker_url": os.environ.get("CLOUDFLARE_OTP_WORKER_URL", "").strip(),
    "cf_worker_secret": os.environ.get("CLOUDFLARE_OTP_WORKER_SECRET", "").strip(),
    "resend_api_key": os.environ.get("RESEND_API_KEY", "").strip(),
    "smtp_host": os.environ.get("SMTP_HOST", "").strip(),
    "smtp_port": int(os.environ.get("SMTP_PORT", "587") or 587),
    "smtp_user": os.environ.get("SMTP_USER", "").strip(),
    "smtp_pass": os.environ.get("SMTP_PASS", "").strip(),
    "email_from": os.environ.get("EMAIL_FROM", "").strip() or "AI Vahana Mitra <noreply@vahanamitra.gov.in>",
    "preferred_email_transport": os.environ.get("EMAIL_TRANSPORT", "auto").strip().lower() or "auto",
}

OTP_TTL_SECONDS = 300  # 5 minutes
MAX_OTP_ATTEMPTS = 5

_otp_lock = threading.Lock()
# email_lower -> {"otp_hash": ..., "expires_at": ..., "attempts": 0, "purpose": "register"|"reset", "pending_user": {...}}
_pending_otps = {}

# token -> user_id
_active_sessions = {}
_session_lock = threading.Lock()


def _mask(val):
    if not val:
        return ""
    if len(val) <= 8:
        return "••••"
    return f"{val[:4]}••••{val[-4:]}"


def resolve_email_transport():
    pref = AUTH_CONFIG.get("preferred_email_transport", "auto")
    available = {
        "cloudflare_worker": bool(AUTH_CONFIG["cf_worker_url"]),
        "resend": bool(AUTH_CONFIG["resend_api_key"]),
        "smtp": bool(AUTH_CONFIG["smtp_host"] and AUTH_CONFIG["smtp_user"] and AUTH_CONFIG["smtp_pass"]),
    }
    if pref in available and available[pref]:
        return pref
    for name in ("cloudflare_worker", "resend", "smtp"):
        if available[name]:
            return name
    return "unconfigured"


def get_cloudflare_auth_status():
    transport = resolve_email_transport()
    using_test_turnstile = AUTH_CONFIG["turnstile_site_key"] == CF_TEST_SITE_KEY
    return {
        "turnstile_site_key": AUTH_CONFIG["turnstile_site_key"],
        "turnstile_mode": "testing" if using_test_turnstile else "production",
        "email_transport": transport,
        "email_configured": transport != "unconfigured",
        "cf_worker_url": AUTH_CONFIG["cf_worker_url"],
        "cf_worker_secret_masked": _mask(AUTH_CONFIG["cf_worker_secret"]),
        "resend_configured": bool(AUTH_CONFIG["resend_api_key"]),
        "smtp_host": AUTH_CONFIG["smtp_host"],
        "smtp_port": AUTH_CONFIG["smtp_port"],
        "smtp_user": AUTH_CONFIG["smtp_user"],
        "email_from": AUTH_CONFIG["email_from"],
        "preferred_email_transport": AUTH_CONFIG["preferred_email_transport"],
    }


def _persist_env(updates):
    existing = {}
    if os.path.exists(_ENV_PATH):
        with open(_ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                s = line.strip()
                if s and not s.startswith("#") and "=" in s:
                    k, v = s.split("=", 1)
                    existing[k.strip()] = v.strip()
    existing.update(updates)
    lines = [
        "# AI Vahana Mitra - Local Configuration (auto-managed, git-ignored)",
        *(f"{k}={v}" for k, v in existing.items()),
        "",
    ]
    with open(_ENV_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def update_cloudflare_email_config(payload, persist_env=True):
    env_updates = {}
    mapping = {
        "turnstile_site_key": ("turnstile_site_key", "CLOUDFLARE_TURNSTILE_SITE_KEY"),
        "turnstile_secret_key": ("turnstile_secret_key", "CLOUDFLARE_TURNSTILE_SECRET_KEY"),
        "cf_worker_url": ("cf_worker_url", "CLOUDFLARE_OTP_WORKER_URL"),
        "cf_worker_secret": ("cf_worker_secret", "CLOUDFLARE_OTP_WORKER_SECRET"),
        "resend_api_key": ("resend_api_key", "RESEND_API_KEY"),
        "smtp_host": ("smtp_host", "SMTP_HOST"),
        "smtp_user": ("smtp_user", "SMTP_USER"),
        "smtp_pass": ("smtp_pass", "SMTP_PASS"),
        "email_from": ("email_from", "EMAIL_FROM"),
        "preferred_email_transport": ("preferred_email_transport", "EMAIL_TRANSPORT"),
    }
    for req_key, (cfg_key, env_key) in mapping.items():
        if req_key in payload and payload[req_key] is not None:
            val = str(payload[req_key]).strip()
            if "••••" in val:
                continue
            if req_key == "smtp_pass":
                val = val.replace(" ", "")
            if val:
                AUTH_CONFIG[cfg_key] = val
                env_updates[env_key] = val
            elif req_key in ("cf_worker_url", "smtp_host", "smtp_user", "smtp_pass", "resend_api_key"):
                AUTH_CONFIG[cfg_key] = ""
                env_updates[env_key] = ""

    if "smtp_port" in payload and payload["smtp_port"]:
        try:
            AUTH_CONFIG["smtp_port"] = int(payload["smtp_port"])
            env_updates["SMTP_PORT"] = str(AUTH_CONFIG["smtp_port"])
        except (TypeError, ValueError):
            pass

    if AUTH_CONFIG["smtp_user"].lower().endswith("@gmail.com") and not AUTH_CONFIG["smtp_host"]:
        AUTH_CONFIG["smtp_host"] = "smtp.gmail.com"
        env_updates["SMTP_HOST"] = "smtp.gmail.com"

    if persist_env and env_updates:
        _persist_env(env_updates)

    return get_cloudflare_auth_status()


def test_email_otp_delivery(test_email, requested_transport=None):
    """Sends a live test OTP email using the requested or configured transport."""
    clean_email = (test_email or "").strip().lower()
    if not clean_email or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", clean_email):
        return False, "Please enter a valid recipient email address for the test.", 400

    if requested_transport == "cloudflare_worker" and not AUTH_CONFIG["cf_worker_url"]:
        return False, "Please enter your Cloudflare Worker URL first (e.g. https://ai-vahan-mitra-email-otp.naveenjavvadi21.workers.dev).", 400
    if requested_transport == "resend" and not AUTH_CONFIG["resend_api_key"]:
        return False, "Please enter your Resend API Key (re_...) first.", 400
    if requested_transport == "smtp" and not (AUTH_CONFIG["smtp_host"] and AUTH_CONFIG["smtp_user"] and AUTH_CONFIG["smtp_pass"]):
        return False, "Please enter your Gmail address and 16-character Google App Password first.", 400

    test_code = f"{secrets.randbelow(1000000):06d}"
    try:
        channel = _deliver_otp_email(
            clean_email,
            test_code,
            "Test User",
            "test_user",
            purpose="register",
            forced_transport=requested_transport,
        )
        return True, {
            "success": True,
            "message": f"Test OTP email delivered to {clean_email} via {channel}!",
            "delivery_channel": channel,
        }, 200
    except RuntimeError as cfg_err:
        return False, str(cfg_err), 503
    except Exception as exc:
        return False, f"Email test failed: {str(exc)}", 502


def hash_password(raw_password):
    return generate_password_hash(raw_password)


def verify_password(user_record, raw_password):
    pwd_hash = user_record.get("password_hash")
    if pwd_hash:
        return check_password_hash(pwd_hash, raw_password)
    legacy = user_record.get("password", "")
    return bool(legacy) and raw_password == legacy


def load_persisted_users():
    if not os.path.exists(_USERS_FILE):
        return []
    try:
        with open(_USERS_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def save_persisted_users(users):
    os.makedirs(_DATA_DIR, exist_ok=True)
    # Persist only non-seeded or all users safely (never write raw passwords)
    serializable = []
    for u in users:
        rec = {k: v for k, v in u.items() if k != "password"}
        if not rec.get("password_hash") and u.get("password"):
            rec["password_hash"] = hash_password(u["password"])
        serializable.append(rec)
    with open(_USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(serializable, f, indent=2)


def verify_cloudflare_turnstile(token, remote_ip=None):
    """
    Verifies a Cloudflare Turnstile response token against Cloudflare's siteverify API.
    """
    if not token or not str(token).strip():
        return False, "Cloudflare human verification (Turnstile) is required."

    secret = AUTH_CONFIG["turnstile_secret_key"]
    payload = {
        "secret": secret,
        "response": str(token).strip(),
    }
    if remote_ip:
        payload["remoteip"] = remote_ip

    try:
        resp = requests.post(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            data=payload,
            timeout=10,
        )
        resp.raise_for_status()
        result = resp.json()
        if result.get("success"):
            return True, None
        codes = ", ".join(result.get("error-codes") or ["verification-failed"])
        return False, f"Cloudflare Turnstile verification failed ({codes})."
    except Exception as exc:
        return False, f"Unable to verify Cloudflare Turnstile challenge: {str(exc)}"


def _build_otp_html(otp_code, full_name, purpose="registration"):
    action_text = "complete your account registration" if purpose == "register" else "reset your account password"
    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: #0f172a; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">AI Vahana Mitra Portal</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #93c5fd;">Cloudflare-Verified Email Security OTP</p>
      </div>
      <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
        <p>Hello <strong>{full_name or 'User'}</strong>,</p>
        <p>Use the 6-digit One-Time Password (OTP) below to {action_text}:</p>
        <div style="margin: 20px 0; padding: 16px; background: #eff6ff; border: 1px dashed #3b82f6; border-radius: 12px; text-align: center;">
          <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #1e3a8a; font-family: monospace;">{otp_code}</span>
        </div>
        <p style="font-size: 12px; color: #64748b;">This OTP expires in <strong>5 minutes</strong>. If you did not request this code, please ignore this email.</p>
      </div>
    </div>
    """


def _deliver_otp_email(to_email, otp_code, full_name, username, purpose="register", forced_transport=None):
    transport = forced_transport if forced_transport in ("cloudflare_worker", "resend", "smtp") else resolve_email_transport()
    subject = f"{otp_code} is your AI Vahana Mitra verification OTP"
    html_body = _build_otp_html(otp_code, full_name, purpose)
    text_body = f"Hello {full_name or username},\n\nYour AI Vahana Mitra verification OTP is: {otp_code}\nThis code expires in 5 minutes."

    if transport == "cloudflare_worker":
        headers = {"Content-Type": "application/json"}
        if AUTH_CONFIG["cf_worker_secret"]:
            headers["X-Worker-Secret"] = AUTH_CONFIG["cf_worker_secret"]
        resp = requests.post(
            AUTH_CONFIG["cf_worker_url"],
            headers=headers,
            json={
                "to": to_email,
                "from": AUTH_CONFIG["email_from"],
                "subject": subject,
                "otp": otp_code,
                "full_name": full_name,
                "username": username,
                "purpose": purpose,
                "html": html_body,
                "text": text_body,
            },
            timeout=15,
        )
        if not resp.ok:
            try:
                err_detail = resp.json().get("error") or resp.text
            except Exception:
                err_detail = resp.text
            raise ValueError(f"Cloudflare Worker ({resp.status_code}): {err_detail}")
        return "cloudflare_worker"

    if transport == "resend":
        idempotency_key = f"avm-{purpose}-{secrets.token_hex(12)}"
        payload = {
            "from": AUTH_CONFIG["email_from"] if ("@" in AUTH_CONFIG["email_from"] and "vahanamitra.gov.in" not in AUTH_CONFIG["email_from"]) else "AI Vahana Mitra <onboarding@resend.dev>",
            "to": [to_email],
            "subject": subject,
            "html": html_body,
            "text": text_body,
        }
        headers = {
            "Authorization": f"Bearer {AUTH_CONFIG['resend_api_key']}",
            "Content-Type": "application/json",
            "Idempotency-Key": idempotency_key,
        }
        resp = None
        for attempt in range(3):
            resp = requests.post("https://api.resend.com/emails", headers=headers, json=payload, timeout=15)
            if resp.status_code in (429, 500, 502, 503, 504) and attempt < 2:
                retry_after = float(resp.headers.get("retry-after", 1 + attempt))
                time.sleep(min(retry_after, 3.0))
                continue
            break
        if not resp.ok:
            try:
                err_msg = resp.json().get("message") or resp.text
            except Exception:
                err_msg = resp.text
            raise ValueError(f"Resend API ({resp.status_code}): {err_msg}")
        return "resend"

    if transport == "smtp":
        msg = EmailMessage()
        msg["Subject"] = subject
        sender_addr = AUTH_CONFIG["email_from"]
        if not sender_addr or "noreply@vahanamitra.gov.in" in sender_addr:
            sender_addr = f"AI Vahana Mitra <{AUTH_CONFIG['smtp_user']}>"
        msg["From"] = sender_addr
        msg["To"] = to_email
        msg.set_content(text_body)
        msg.add_alternative(html_body, subtype="html")

        smtp_pass = AUTH_CONFIG["smtp_pass"].replace(" ", "")
        if "gmail.com" in AUTH_CONFIG["smtp_host"].lower() and not re.match(r"^[a-zA-Z]{16}$", smtp_pass):
            raise ValueError(
                f"Invalid Google App Password format for {AUTH_CONFIG['smtp_user']}. "
                "Google App Passwords are 16 letters (no underscores/numbers). "
                "Create one at https://myaccount.google.com/apppasswords (with 2-Step Verification ON) and paste it here."
            )

        port = int(AUTH_CONFIG["smtp_port"] or 587)
        try:
            if port == 465:
                with smtplib.SMTP_SSL(AUTH_CONFIG["smtp_host"], port, timeout=15) as server:
                    server.login(AUTH_CONFIG["smtp_user"], smtp_pass)
                    server.send_message(msg)
            else:
                with smtplib.SMTP(AUTH_CONFIG["smtp_host"], port, timeout=15) as server:
                    server.ehlo()
                    server.starttls()
                    server.login(AUTH_CONFIG["smtp_user"], smtp_pass)
                    server.send_message(msg)
        except (smtplib.SMTPAuthenticationError, smtplib.SMTPServerDisconnected):
            raise ValueError(
                f"Gmail/SMTP rejected login for {AUTH_CONFIG['smtp_user']}. "
                "Ensure 2-Step Verification is ON and use a 16-letter Google App Password from https://myaccount.google.com/apppasswords."
            )
        return "smtp"

    raise RuntimeError(
        "Real Email OTP delivery is not configured yet. Please set CLOUDFLARE_OTP_WORKER_URL, "
        "RESEND_API_KEY, or SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) in Cloudflare & Email OTP Setup."
    )


def request_registration_otp(payload, existing_users, remote_ip=None):
    """Validates signup details + Cloudflare Turnstile and emails a real 6-digit OTP."""
    username = (payload.get("username") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    full_name = (payload.get("name") or payload.get("full_name") or "").strip()
    password = payload.get("password") or ""
    role = (payload.get("role") or "Citizen").strip()
    department = (payload.get("department") or "").strip()
    turnstile_token = payload.get("turnstile_token") or payload.get("cf_turnstile_response")

    if not full_name:
        return False, "Full name is required.", 400
    if not username or len(username) < 3 or not re.match(r"^[A-Za-z0-9_.-]+$", username):
        return False, "Username must be at least 3 characters (letters, numbers, _, ., -).", 400
    if not email or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return False, "Please enter a valid email address.", 400
    if len(password) < 6:
        return False, "Password must be at least 6 characters long.", 400
    if role not in ("Citizen", "Government Authority", "Admin"):
        return False, "Invalid role selected.", 400

    # Check duplicates
    for u in existing_users:
        if u.get("username", "").lower() == username.lower():
            return False, f"Username '{username}' is already taken.", 409
        if u.get("email", "").lower() == email:
            return False, f"Email '{email}' is already registered.", 409

    # Verify Cloudflare Turnstile challenge
    cf_ok, cf_err = verify_cloudflare_turnstile(turnstile_token, remote_ip=remote_ip)
    if not cf_ok:
        return False, cf_err, 403

    otp_code = f"{secrets.randbelow(1000000):06d}"
    otp_hash = generate_password_hash(otp_code)

    try:
        delivery_channel = _deliver_otp_email(email, otp_code, full_name, username, purpose="register")
    except RuntimeError as cfg_err:
        return False, str(cfg_err), 503
    except Exception as exc:
        return False, f"Failed to deliver OTP email: {str(exc)}", 502

    pending_user = {
        "username": username,
        "name": full_name,
        "email": email,
        "role": role,
        "department": department or ("Citizen Grievance Cell" if role == "Citizen" else "PWD Operations Division"),
        "phone": (payload.get("phone") or "").strip(),
        "password_hash": hash_password(password),
        "email_verified": True,
        "cloudflare_verified": True,
    }

    with _otp_lock:
        _pending_otps[email] = {
            "otp_hash": otp_hash,
            "expires_at": time.time() + OTP_TTL_SECONDS,
            "attempts": 0,
            "purpose": "register",
            "pending_user": pending_user,
        }

    return True, {
        "success": True,
        "message": f"6-digit verification OTP sent to {email} via {delivery_channel}.",
        "email": email,
        "delivery_channel": delivery_channel,
        "expires_in_seconds": OTP_TTL_SECONDS,
    }, 200


def verify_registration_otp(email, otp_code, users_list):
    """Verifies the 6-digit OTP and activates the newly registered user."""
    clean_email = (email or "").strip().lower()
    clean_otp = (otp_code or "").strip()

    if not clean_email or not clean_otp:
        return False, "Email and 6-digit OTP are required.", 400

    with _otp_lock:
        entry = _pending_otps.get(clean_email)
        if not entry or entry.get("purpose") != "register":
            return False, "No pending OTP found for this email. Please request a new OTP.", 404

        if time.time() > entry["expires_at"]:
            del _pending_otps[clean_email]
            return False, "OTP has expired. Please request a new verification code.", 410

        entry["attempts"] += 1
        if entry["attempts"] > MAX_OTP_ATTEMPTS:
            del _pending_otps[clean_email]
            return False, "Too many invalid OTP attempts. Please request a new OTP.", 429

        if not check_password_hash(entry["otp_hash"], clean_otp):
            remaining = MAX_OTP_ATTEMPTS - entry["attempts"]
            return False, f"Invalid OTP code. {remaining} attempt(s) remaining.", 401

        pending_user = dict(entry["pending_user"])
        del _pending_otps[clean_email]

    # Ensure uniqueness again under creation
    if any(u.get("username", "").lower() == pending_user["username"].lower() or u.get("email", "").lower() == clean_email for u in users_list):
        return False, "Account already exists.", 409

    role_prefix = {"Admin": "ADM", "Government Authority": "ENG", "Citizen": "CIT"}.get(pending_user["role"], "USR")
    now_ts = time.strftime("%Y-%m-%d %H:%M:%S")
    pending_user["id"] = f"USR-{role_prefix}-{len(users_list) + 1:02d}"
    pending_user["created_at"] = now_ts
    pending_user["last_login_at"] = now_ts
    pending_user["login_count"] = 1
    pending_user["status"] = "Active"

    users_list.append(pending_user)
    save_persisted_users(users_list)

    token = issue_session_token(pending_user["id"])
    safe_user = {k: v for k, v in pending_user.items() if k not in ("password", "password_hash")}

    return True, {
        "success": True,
        "message": "Email verified via Cloudflare OTP! Account created.",
        "token": token,
        "user": safe_user,
    }, 201


def request_password_reset_otp(email, existing_users, turnstile_token, remote_ip=None):
    clean_email = (email or "").strip().lower()
    if not clean_email:
        return False, "Registered email is required.", 400

    matched = next((u for u in existing_users if u.get("email", "").lower() == clean_email), None)
    if not matched:
        return False, "No registered account found with that email address.", 404

    cf_ok, cf_err = verify_cloudflare_turnstile(turnstile_token, remote_ip=remote_ip)
    if not cf_ok:
        return False, cf_err, 403

    otp_code = f"{secrets.randbelow(1000000):06d}"
    try:
        delivery_channel = _deliver_otp_email(clean_email, otp_code, matched.get("name", ""), matched.get("username", ""), purpose="reset")
    except RuntimeError as cfg_err:
        return False, str(cfg_err), 503
    except Exception as exc:
        return False, f"Failed to send reset OTP email: {str(exc)}", 502

    with _otp_lock:
        _pending_otps[clean_email] = {
            "otp_hash": generate_password_hash(otp_code),
            "expires_at": time.time() + OTP_TTL_SECONDS,
            "attempts": 0,
            "purpose": "reset",
            "user_id": matched["id"],
        }

    return True, {
        "success": True,
        "message": f"Password reset OTP sent to {clean_email} via {delivery_channel}.",
        "delivery_channel": delivery_channel,
    }, 200


def verify_password_reset_otp(email, otp_code, new_password, users_list):
    clean_email = (email or "").strip().lower()
    clean_otp = (otp_code or "").strip()
    if len(new_password or "") < 6:
        return False, "New password must be at least 6 characters.", 400

    with _otp_lock:
        entry = _pending_otps.get(clean_email)
        if not entry or entry.get("purpose") != "reset":
            return False, "No pending password reset OTP found.", 404
        if time.time() > entry["expires_at"]:
            del _pending_otps[clean_email]
            return False, "Reset OTP expired. Please request a new code.", 410
        entry["attempts"] += 1
        if entry["attempts"] > MAX_OTP_ATTEMPTS:
            del _pending_otps[clean_email]
            return False, "Too many invalid attempts.", 429
        if not check_password_hash(entry["otp_hash"], clean_otp):
            return False, "Invalid reset OTP code.", 401
        user_id = entry["user_id"]
        del _pending_otps[clean_email]

    for u in users_list:
        if u.get("id") == user_id:
            u["password_hash"] = hash_password(new_password)
            u.pop("password", None)
            save_persisted_users(users_list)
            return True, {"success": True, "message": "Password updated! You can now sign in."}, 200

    return False, "User account not found.", 404


def issue_session_token(user_id):
    token = f"avm-{user_id}-{secrets.token_urlsafe(24)}"
    with _session_lock:
        _active_sessions[token] = user_id
    return token


def get_user_for_token(token, users_list):
    if not token:
        return None
    clean = token.replace("Bearer ", "").strip()
    with _session_lock:
        uid = _active_sessions.get(clean)
    if not uid:
        return None
    return next((u for u in users_list if u.get("id") == uid), None)
