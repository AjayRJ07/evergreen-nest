FIRST TIME SETUP


1 have python and react installed in pc


2 in powershell run command
winget install Python.Python.3.10


3 create command prompt terminal - terminal 1
run commands in /frontend
npm i
npm i react-router-dom
npm i concurrently
npm install react-easy-crop
npm install browser-image-compression
npm install jspdf html2canvas


4 create new command prompt terminal - terminal 2
run commands in /backend
py -3.10 -m venv venv
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
venv\Scripts\activate
pip install tensorflow==2.13.0
pip install numpy pillow
pip install flask flask-cors
pip install werkzeug
pip install pyjwt
pip install uuid




FOR RUNNING THE PROJECT

1. create new command prompt terminal - terminal 1
run command in /frontend
npm run dev

2. create new command prompt terminal - terminal 2
run command in /backend
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
venv\Scripts\activate
python app.py

NOTE : It takes time to load AI model, so wait for terminal 2 to load
completely.

NOTE : Keep both terminals running to keep the program fully functional.

NOTE : Admin password is generated at first run
Admin Login : admin@evergreen.com
Admin Passw : admin123

NOTE : before running the project
copy and replace the data in old data folder to /backend to run the
project on old data. To get a clean start, delete those two files/folders
from /backend. These two files/folders are the main database of the project.