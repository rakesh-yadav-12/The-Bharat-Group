import os, secrets, sqlite3
from datetime import datetime
from flask import Flask, abort, flash, redirect, render_template, request, session, url_for

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
DB = os.path.join(app.root_path, "enquiries.db")
app.jinja_env.globals["has_img"] = lambda n: os.path.exists(os.path.join(app.root_path, "static", "img", n))
WHATSAPP = "919999999999"  # change to your real number
EMAIL = "info@example.com"  # change to your real email
PHONE = "+91 99999 99999"  # change to your real phone
ADDRESS = "India"  # change to your real address

# Change these links to your real social pages
SOCIAL = [
    ("Facebook", "https://facebook.com/", "facebook"),
    ("Instagram", "https://instagram.com/", "instagram"),
    ("LinkedIn", "https://linkedin.com/", "linkedin"),
    ("X", "https://x.com/", "x"),
    ("YouTube", "https://youtube.com/", "youtube"),
    ("WhatsApp", "https://wa.me/" + WHATSAPP, "whatsapp"),
]

COMPANIES = {
    "steel": {
        "name": "The Bharat Steel",
        "site": "https://the-bharat-steel.onrender.com",
        "line": "Strong steel for homes, factories and infrastructure.",
        "hook": "Build stronger with The Bharat Steel.",
        "teaser": "TMT bars, structural steel, sheets, pipes and bulk supply for builders, contractors and dealers. See everything on our website.",
        "chips": ["TMT bars", "Structural steel", "Bulk supply"],
        "items": [
            ("TMT bars", "Reinforcement bars for house and building construction."),
            ("Structural steel", "Angles, channels and beams for sheds and frames."),
            ("Sheets and plates", "Flat steel for fabrication and industrial work."),
            ("Pipes and tubes", "Round and square sections for many uses."),
            ("Bulk supply", "Orders for builders, contractors and dealers."),
        ],
    },
    "tech": {
        "name": "The Bharat Tech",
        "site": "https://the-bharat-tech.onrender.com/#model",
        "line": "Your ideas. Our technology. Shared success.",
        "hook": "Get your business online with The Bharat Tech.",
        "teaser": "First 2 websites free and just ₹1 to start. Websites, software, automation and AI for your business. See how it works on our website.",
        "chips": ["Free first 2 websites", "₹1 to start", "AI and automation"],
        "items": [
            ("Web development", "Business websites, landing pages and web apps."),
            ("Software development", "Custom software for your business needs."),
            ("E-commerce", "Online stores and product systems."),
            ("Automation", "Workflow automation and integrations."),
            ("AI and ML solutions", "AI-powered applications and smart automation."),
            ("Business tools", "Dashboards and management systems."),
        ],
        "offer": "First 2 websites free. ₹1 to start. Maintenance of ₹499 a month "
                 "(never more than your profit), and ₹0 if there is no profit.",
    },
}

def db():
    con = sqlite3.connect(DB)
    con.execute("CREATE TABLE IF NOT EXISTS enquiry(id INTEGER PRIMARY KEY, at TEXT,"
                " company TEXT, name TEXT, phone TEXT, message TEXT)")
    return con

@app.context_processor
def common():
    if "csrf" not in session:
        session["csrf"] = secrets.token_hex(16)
    return dict(companies=COMPANIES, whatsapp=WHATSAPP, email=EMAIL,
                phone=PHONE, address=ADDRESS, social=SOCIAL,
                csrf=session["csrf"], year=datetime.now().year)

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/<slug>")
def company(slug):
    if slug not in COMPANIES:
        abort(404)
    return render_template("company.html", slug=slug, c=COMPANIES[slug])

@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        f = {k: request.form.get(k, "").strip()[:1000]
             for k in ("company", "name", "phone", "message")}
        if request.form.get("csrf") != session.get("csrf"):
            abort(400)
        if all(f.values()) and f["company"] in COMPANIES:
            con = db()
            with con:
                con.execute("INSERT INTO enquiry(at,company,name,phone,message) VALUES(?,?,?,?,?)",
                            (datetime.now().isoformat(timespec="seconds"), *f.values()))
            con.close()
            flash("Enquiry sent. We will call you soon.")
            return redirect(url_for("contact"))
        flash("Please fill in all the fields.")
    return render_template("contact.html", chosen=request.values.get("company", ""))

@app.errorhandler(404)
def not_found(e):
    return render_template("404.html"), 404

@app.cli.command("enquiries")
def show_enquiries():
    """Print all saved enquiries."""
    for row in db().execute("SELECT * FROM enquiry ORDER BY id DESC"):
        print(*row, sep=" | ")

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
