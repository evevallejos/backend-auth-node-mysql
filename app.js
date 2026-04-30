const express = require("express");
const cors = require("cors");

const { connection } = require("./connection");
const seguridad = require("./seguridad");

const app = express();

app.use(cors());
app.use(express.json());


// 👉 REGISTRO
app.post("/registro", (req, res) => {
    const { email, password } = req.body;

    const passwordHash = seguridad.hashPassword(password);

    const query = "INSERT INTO usuarios (email, password) VALUES (?, ?)";

    connection.query(query, [email, passwordHash], (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }
        res.json({ mensaje: "Usuario registrado" });
    });
});


// 👉 LOGIN
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    const query = "SELECT * FROM usuarios WHERE email = ?";

    connection.query(query, [email], (err, results) => {
        if (err) return res.status(500).json(err);

        if (results.length === 0) {
            return res.status(401).json({ mensaje: "Usuario no existe" });
        }

        const usuario = results[0];

        const valido = seguridad.comparePassword(password, usuario.password);

        if (!valido) {
            return res.status(401).json({ mensaje: "Contraseña incorrecta" });
        }

        res.json({ mensaje: "Login correcto" });
    });
});


app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000");
});