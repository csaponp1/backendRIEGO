import express from "express";
import cors from "cors";
import { Pool } from "pg";
const UMBRAL = 30;

const app = express();
app.use(cors());
app.use(express.json());
let humedadActual = 50;
let bombaActiva = false;




//modifique la forma de importar y no usando constantes
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "bd_bomba",
  password: "1234",
  port: 5432,
});

app.get("/api/estado", (req, res) => {
  res.json({ humedad: humedadActual, bomba: bombaActiva });
});

//Logica base (Node backend: en tu backend, donde recibes la humedad desde el ESP8266, agrega la condicion:)
app.post("/api/sensores", async(req,res)=>{
  const { humedad } = req.body;

  try {
    // Guardar en PostgreSQL
    const result = await pool.query(
      "INSERT INTO lecturas_humedad (humedad) VALUES ($1) RETURNING *",
      [humedad]
    );
    console.log("🌱 Lectura guardada:", result.rows[0]);
    res.json({ ok:true, data: result.rows[0]});
  } catch(err) {
    console.error("XXXxxxerror al guardar en la base de datos PostgreSQLXXXxxx", err);
    res.status(500).json({error: "Error en el servidor"})
  }
});
//endpoint para consultar los ultimos valores asi el dashboard en Next.js puede consultar que es lo que debe ser

app.get("/api/historial", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM lecturas_humedad ORDER BY fecha DESC LIMIT 20"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener datos" });
  }
});

app.post("/api/bomba", (req, res) => {
  const { activar } = req.body;
  bombaActiva = activar;
  console.log(`Bomba: ${activar ? "ENCENDIDA 💧" : "APAGADA ⛔"}`);
  res.json({ bomba: bombaActiva });
});

setInterval(() => {
  humedadActual = Math.max(10, Math.min(100, humedadActual + (Math.random()*8 - 4)));
}, 5000);

app.listen(4000, () => console.log("✅ API Node corriendo en 4000"));


//Funcion enviar alerta
function enviarNotificacion(msg){
    //despues esto será correo, push o Whatsapp
    console.log(`Notificacion: ${msg}`);
}