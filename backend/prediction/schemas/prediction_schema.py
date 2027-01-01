"""
Validation and Schemas for Predictive Road Maintenance.
Enforces file format, size limits, and response serialization.
"""

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

def validate_image_file(file_storage):
    """
    Validates uploaded image file against allowed formats and maximum 10MB size.
    Returns (is_valid, error_message)
    """
    if not file_storage or file_storage.filename == "":
        return False, "Please select a road image first."

    filename = file_storage.filename.lower()
    ext = filename.rsplit(".", 1)[-1] if "." in filename else ""

    if ext not in ALLOWED_EXTENSIONS:
        return False, "Please upload a JPG, JPEG, PNG or WEBP image."

    # Check file size (seek to end)
    file_storage.seek(0, 2)
    size = file_storage.tell()
    file_storage.seek(0)  # Reset to beginning

    if size > MAX_FILE_SIZE_BYTES:
        return False, "Image size must be below 10 MB."

    if size == 0:
        return False, "Uploaded image file is empty."

    return True, None
