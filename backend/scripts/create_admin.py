"""Utility script to create the first admin without hitting the API."""
from getpass import getpass

from backend.app.auth import get_password_hash
from backend.app.database import SessionLocal
from backend.app.models import Admin


def main():
    session = SessionLocal()
    try:
        username = input("Username: ")
        password = getpass("Password: ")
        if session.query(Admin).filter(Admin.username == username).first():
            print("Admin already exists")
            return
        admin = Admin(username=username, password_hash=get_password_hash(password))
        session.add(admin)
        session.commit()
        print("Admin created")
    finally:
        session.close()


if __name__ == "__main__":
    main()
