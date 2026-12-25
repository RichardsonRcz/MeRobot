"""Desktop shortcut: start the normal credential gate when necessary."""
import socket
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

def listening():
    try:
        with socket.create_connection(("127.0.0.1",8765),timeout=.3):
            return True
    except OSError:
        return False

if not listening():
    subprocess.Popen([sys.executable,"-B",str(Path(__file__).with_name("server.py")),"serve"])
    for _ in range(30):
        if listening():
            break
        time.sleep(.1)
webbrowser.open("http://127.0.0.1:8765/")
