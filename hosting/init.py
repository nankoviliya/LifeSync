"""Create local Compose secrets once, without printing or replacing them."""
from pathlib import Path
import secrets

directory = Path(__file__).resolve().parent / "secrets"
directory.mkdir(mode=0o700)
for name in ("DB_PASSWD", "JWT_SECRET_KEY"):
    path = directory / name
    with path.open("x", encoding="ascii") as output:
        output.write(secrets.token_hex(64))
    # Compose bind mounts must be readable by the container's service user.
    path.chmod(0o444)
