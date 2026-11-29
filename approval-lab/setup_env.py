import os
from secrets import token_urlsafe


def create_private_file(path, flags):
    return os.open(path, flags, 0o600)


with open(".env", "x", opener=create_private_file) as config:
    for key in ("JWT_SECRET", "DB_PASSWORD", "EMPLOYEE_PASSWORD", "ADMIN_PASSWORD"):
        print(f"{key}={token_urlsafe(36)}", file=config)
