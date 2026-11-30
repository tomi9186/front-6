import { useState } from "react";
import "./Kontakt.css";

const initialForm = {
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    message: "",
    website: ""
};

function Kontakt() {
    const [form, setForm] = useState(initialForm);
    const [status, setStatus] = useState({ type: "", message: "" });
    const [isSending, setIsSending] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((currentForm) => ({ ...currentForm, [name]: value }));
    };

    const handleSubmit = async (event) => { 
        event.preventDefault();
        setIsSending(true);
        setStatus({ type: "", message: "" });

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || "Poruku nije moguće poslati. Pokušajte ponovno.");
            }

            setForm(initialForm);
            setStatus({ type: "success", message: result.message });
        } catch (error) {
            setStatus({
                type: "error",
                message: error.message || "Došlo je do pogreške. Pokušajte ponovno."
            });
        } finally {
            setIsSending(false);
        }
    };

    return (
        <main className="contact-page">
            <section className="contact-card" aria-labelledby="contact-title">
                <div className="contact-intro">
                    <span className="contact-eyebrow">Javite nam se</span>
                    <h1 id="contact-title">Kako vam možemo pomoći?</h1>
                    <p>
                        Ispunite obrazac i javit ćemo vam se u najkraćem mogućem roku.
                    </p>
                    <a className="contact-email" href="mailto:info@menuto.hr">
                        info@menuto.hr
                    </a>
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                    <div className="contact-name-fields">
                        <div className="contact-field">
                            <label htmlFor="contact-first-name">Ime</label>
                            <input
                                id="contact-first-name"
                                name="firstName"
                                type="text"
                                autoComplete="given-name"
                                maxLength="80"
                                value={form.firstName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="contact-field">
                            <label htmlFor="contact-last-name">Prezime</label>
                            <input
                                id="contact-last-name"
                                name="lastName"
                                type="text"
                                autoComplete="family-name"
                                maxLength="80"
                                value={form.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="contact-field">
                        <label htmlFor="contact-email">Email adresa</label>
                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            maxLength="254"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="contact-field">
                        <label htmlFor="contact-subject">Naslov poruke</label>
                        <input
                            id="contact-subject"
                            name="subject"
                            type="text"
                            maxLength="160"
                            value={form.subject}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="contact-field">
                        <label htmlFor="contact-message">Poruka</label>
                        <textarea
                            id="contact-message"
                            name="message"
                            rows="6"
                            maxLength="5000"
                            value={form.message}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="contact-honeypot" aria-hidden="true">
                        <label htmlFor="contact-website">Web stranica</label>
                        <input
                            id="contact-website"
                            name="website"
                            type="text"
                            autoComplete="off"
                            tabIndex="-1"
                            value={form.website}
                            onChange={handleChange}
                        />
                    </div>

                    <button className="contact-submit" type="submit" disabled={isSending}>
                        {isSending ? "Šaljem poruku..." : "Pošalji poruku"}
                    </button>

                    <p className="contact-privacy">
                        Vaše podatke koristimo isključivo kako bismo odgovorili na upit.
                    </p>

                    <div
                        className={`contact-status ${status.type ? `is-${status.type}` : ""}`}
                        role="status"
                        aria-live="polite"
                    >
                        {status.message}
                    </div>
                </form>
            </section>
        </main>
    );
}

export default Kontakt;