# The Bharat Group (Flask)

## Run on your computer
    pip install -r requirements.txt
    python app.py
Open http://127.0.0.1:5000

## See enquiries
    flask --app app enquiries

## Put online on Render (free)
1. Upload this folder to a new GitHub repository (the file `render.yaml` is already included).
2. On render.com: New > Blueprint (or New > Web Service) > connect the repository.
3. If you use Web Service: Build command `pip install -r requirements.txt`, Start command `gunicorn app:app`, Instance type Free, and add environment variable SECRET_KEY with a long random value.
4. Deploy. Your site opens on https://<name>.onrender.com

Free plan notes:
- The site sleeps after about 15 minutes without visitors; the first visit after that takes about a minute.
- Local files are deleted on restart, so enquiries.db is not permanent. Use WhatsApp/email for real enquiries or add a hosted database.

## Change before going live
- WHATSAPP, EMAIL, PHONE, ADDRESS and SOCIAL links in app.py
- Real photos: put your photos in static/img/ and use them in the templates
- Steel products in app.py (these are samples)

## Robot guide
static/js/main.js: any link with data-point="steel" or data-point="tech" makes the robots point to it.
Robot drawing: templates/_robot.html
