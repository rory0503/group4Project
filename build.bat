@echo off

echo installing fastapi...
python -m pip install fastapi[standard] --only-binary=:all:

echo installing requests...
python -m pip install requests

echo installing sqlalchemy...
python -m pip install sqlalchemy

echo installing pymysql...
python -m pip install pymysql

echo installing ceyptography...
python -m pip install cryptography

echo installing pwdlib...
python -m pip install pwdlib

echo insalling front end packages...
cd greenAiTracker
call npm install
cd ..

echo starting front end...
start "front end" cmd /k "cd greenAiTracker && npm run dev"

echo starting server...


python -m fastapi dev app/main.py

pause

