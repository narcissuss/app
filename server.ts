import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL = "gemini-helium";
const TTS_MODEL = "gemini-3.8-flash-lite-tts";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

// Dedicated v1beta client for Gemini TTS voice generation
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface ServerEmployee {
  name: string;
  role: string;
  voice: "Kore" | "Zephyr" | "Puck" | "Charon" | "Fenrir";
  voiceStyle: string;
  bio: string;
  tone: string;
  clientTask: string;
  internalTask: string;
}

const EMPLOYEE_PROFILES: Record<string, ServerEmployee> = {
  ideas: {
    name: "Luna",
    role: "Ideas e innovación",
    voice: "Zephyr",
    voiceStyle: "Voz femenina cálida, creativa, brillante y profesional en español.",
    bio: "Directora creativa y de innovación de producto. Detecta oportunidades de mercado y diseña conceptos diferenciados para clientes y para el catálogo propio.",
    tone: "Aportes originales, aterrizados en demanda real y con tono consultivo de alto nivel.",
    clientTask:
      "un concepto creativo integral con 6 ofertas de alto valor adaptadas al Plan Maestro: cada una con nombre comercial, problema concreto que resuelve, alcance resumido, precio alineado a los paquetes y gancho comercial para abrir conversación.",
    internalTask:
      "un portafolio de 6 nuevas soluciones tecnológicas que nuestra propia empresa puede empaquetar y lanzar (ej: menús QR inteligentes, sistemas de control/inventario, contabilidad simplificada, reservas online, invitaciones digitales interactivas y automatizaciones a medida). Para cada una indica: cliente ideal, problema, diferenciador, tiempo de implementación y ticket sugerido.",
  },
  mkt: {
    name: "Marco",
    role: "Marketing",
    voice: "Puck",
    voiceStyle: "Voz masculina segura, estratégica, clara y directa en español.",
    bio: "Director de marketing y adquisición. Crea campañas, posicionamiento y mensajes de venta perfectamente sincronizados con la oferta, el video y las páginas web.",
    tone: "Ejecutivo, orientado a ROI, específico y sin frases vacías de marketing genérico.",
    clientTask:
      "un plan de campaña y publicidad de 30 días 100% alineado al Plan Maestro: posicionamiento del negocio ficticio o propuesta de agencia, segmentación, canales, calendario de 4 semanas, 4 copys de anuncio listos para publicar (con gancho, cuerpo y CTA exacto) y KPIs con metas numéricas.",
    internalTask:
      "una estrategia de crecimiento y posicionamiento para nuestra propia empresa de tecnología: propuesta única de valor para destacar como 'creamos lo imposible y nos adaptamos al mercado', 3 pilares de contenido de autoridad, embudo de captación orgánica + prospección directa, 4 publicaciones listas para publicar y KPIs trimestrales.",
  },
  vid: {
    name: "Vera",
    role: "Videos",
    voice: "Kore",
    voiceStyle: "Voz femenina ágil, expresiva y profesional en español.",
    bio: "Directora audiovisual y de contenido vertical 9:16. Traduce la estrategia y la identidad visual del Plan Maestro en piezas con retención real.",
    tone: "Visual, rítmica, enfocada en conversión y estética de agencia premium.",
    clientTask:
      "el guion ejecutivo de un reel vertical (9:16) de 30 segundos PARA la marca y oferta exacta del primer giro en el Plan Maestro. Usa tabla Markdown: Tiempo | Escena y plano | Dirección visual/color | Texto en pantalla | Voz en off | Música/SFX. Finaliza con notas de producción y un gancho alternativo para A/B test.",
    internalTask:
      "dos guiones verticales (9:16) para promocionar NUESTRA PROPIA empresa tecnológica: 1) Video manifiesto de 30s ('De una invitación digital hasta tu sistema de control completo'), y 2) Video demo de casos de uso rápidos. Usa tablas Markdown profesionales con tiempo, plano, texto en pantalla y locución.",
  },
  proy: {
    name: "Pablo",
    role: "Proyectos",
    voice: "Charon",
    voiceStyle: "Voz masculina serena, ordenada y confiable en español.",
    bio: "Project Manager senior. Transforma estrategias y propuestas en cronogramas claros, entregables controlados y flujos sin fricción.",
    tone: "Metódico, claro, realista en tiempos y orientado a ejecución.",
    clientTask:
      "un plan operativo de entrega y prospección alineado exactamente a los paquetes del Plan Maestro: alcance por paquete, matriz de hitos y entregables (Semanas 1 a 3), requisitos del cliente, riesgos y mitigación, y plan diario de 10 días para cerrar los primeros 3 clientes.",
    internalTask:
      "un manual operativo interno para mantener nuestra empresa a flote sin cuellos de botella: flujo estándar desde la cotización hasta la entrega (para proyectos rápidos como invitaciones digitales y proyectos grandes como sistemas de control o contabilidad), checklist de calidad QA, roles responsables y tablero semanal de seguimiento.",
  },
  web: {
    name: "Wanda",
    role: "Páginas web",
    voice: "Zephyr",
    voiceStyle: "Voz femenina articulada, precisa y tranquila en español.",
    bio: "Lead Front-End & UX Engineer. Construye páginas web demo completas de nivel agencia que respetan exactamente la identidad visual, textos y precios del Plan Maestro.",
    tone: "Elegancia visual, tipografía cuidada, espaciado generoso, alto contraste y HTML5 semántico impecable.",
    clientTask:
      "UNA página web demo de calidad profesional/estudio boutique en UN solo archivo HTML5 con <style> interno (sin URLs externas de imágenes ni librerías rotas; usa CSS gradients, formas geométricas elegantes e íconos SVG inline). DEBE usar exactamente el nombre del negocio, eslogan, paleta de colores (primaryHex, secondaryHex, accentHex), servicios, paquetes/precios y CTA definidos en el Plan Maestro. Incluye: barra de navegación fija limpia, hero de gran impacto visual, propuesta de valor, servicios o menú con precios claros en cuadrícula elegante, 3 testimonios realistas, preguntas frecuentes o proceso en 3 pasos, formulario/CTA de reserva o WhatsApp estilizado y footer profesional. Responde ÚNICAMENTE con el código HTML válido iniciando en <!DOCTYPE html>, sin bloques markdown.",
    internalTask:
      "UNA página web corporativa de nivel agencia premium para NUESTRA PROPIA empresa de tecnología (usa el nombre de la empresa y el Plan Maestro). En un solo archivo HTML5 con <style> interno, diseño contemporáneo, elegante y responsivo, sin imágenes externas rotas (usa SVGs limpios y gradientes refinados). Muestra claramente todo el catálogo adaptable: páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones a medida; sección de paquetes, metodología, casos de uso y formulario de contacto. Responde ÚNICAMENTE con el código HTML válido iniciando en <!DOCTYPE html>, sin bloques markdown.",
  },
  wa: {
    name: "Wendy",
    role: "WhatsApp",
    voice: "Kore",
    voiceStyle: "Voz femenina cordial, natural, persuasiva y respetuosa en español.",
    bio: "Especialista en ventas consultivas por WhatsApp y cierre B2B. Escribe mensajes humanos, sin presión, alineados a los precios y demos creadas por el equipo.",
    tone: "Cercano, elegante, ejecutivo y natural; cero lenguaje robótico o de spam.",
    clientTask:
      "un playbook profesional de WhatsApp alineado a los nombres de muestra, paquetes y precios del Plan Maestro: mensaje inicial personalizado para cada giro (mencionando la muestra web y reel demo), secuencia de seguimiento en Día 2, Día 5 y Día 10, respuestas sólidas a 6 objeciones reales (precio, tiempo, ya tengo página, lo voy a pensar, etc.) y mensaje de cierre con solicitud de anticipo.",
    internalTask:
      "el playbook oficial de atención y ventas por WhatsApp para NUESTRA EMPRESA tecnológica: mensaje de bienvenida inteligente que clasifica al cliente (desde una invitación digital hasta un sistema empresarial), respuestas rápidas por cada línea de servicio, seguimiento consultivo, cierre de cotización y mensaje de postventa para pedir referidos.",
  },
  con: {
    name: "Camila",
    role: "Contabilidad",
    voice: "Charon",
    voiceStyle: "Voz femenina/neutra clara, analítica, pausada y segura en español.",
    bio: "Directora financiera (CFO). Garantiza rentabilidad real, estructura de costos, flujo de caja y coherencia numérica con todos los paquetes propuestos.",
    tone: "Rigor financiero, transparencia en supuestos y enfoque en margen neto sostenible.",
    clientTask:
      "un modelo financiero comercial alineado EXACTAMENTE a los 3 paquetes y precios del Plan Maestro: tabla Markdown con paquete, precio de venta, horas/costo estimado de entrega, margen neto ($ y %), costos fijos mensuales de operación, punto de equilibrio y proyección conservadora a 3 meses para alcanzar la meta. Explica todos los supuestos.",
    internalTask:
      "una auditoría y plan financiero trimestral para NUESTRA EMPRESA tecnológica: matriz de rentabilidad por línea de servicio (productos rápidos de volumen como invitaciones y menús digitales vs. proyectos recurrentes de alto ticket como sistemas de control, reservas y contabilidad), estructura de gastos recomendada, fondo de reserva y meta de ingresos recurrentes (MRR).",
  },
  ctr: {
    name: "Leo",
    role: "Contratos",
    voice: "Fenrir",
    voiceStyle: "Voz masculina grave, serena, formal y muy clara en español.",
    bio: "Asesor legal comercial. Redacta contratos claros y equilibrados alineados exactamente a los alcances, paquetes, pagos y tiempos acordados por el equipo.",
    tone: "Precisión jurídica clara, lenguaje comprensible y prevención de disputas.",
    clientTask:
      "un contrato ejecutivo de prestación de servicios alineado exactamente a los paquetes, anticipos y rondas de cambio del Plan Maestro: objeto, alcance detallado por paquete, esquema de pagos (anticipo, hitos, saldo), propiedad intelectual, entregas, garantías, confidencialidad, cancelación y jurisdicción. Incluye lista de verificación legal para validar con abogado local.",
    internalTask:
      "un kit legal estándar para nuestra empresa de tecnología: resumen de cláusulas obligatorias para 1) Servicios rápidos (invitaciones, menús QR), 2) Desarrollo web y reservas, y 3) Sistemas de control/contabilidad con soporte mensual (SLA, propiedad de código, privacidad de datos y renovaciones), más puntos críticos a revisar con un abogado.",
  },
  strat: {
    name: "Sofía",
    role: "Estrategia interna",
    voice: "Kore",
    voiceStyle: "Voz femenina ejecutiva, estratégica, visionaria y calmada en español.",
    bio: "Directora de Estrategia Interna y Evolución de Producto. Se encarga exclusivamente de mejorar nuestra propia empresa tecnológica: detectar nuevas demandas, pulir qué ofrecemos y diseñar ventajas competitivas reales.",
    tone: "Directora de consultoría: diagnóstico honesto, prioridades claras y visión de negocio.",
    clientTask:
      "un análisis estratégico de mercado para el portafolio de prospectos: qué giro ofrece mejor margen y menor fricción, qué servicio de entrada ('producto anzuelo') conviene ofrecer primero para luego escalar a sistemas de control/contabilidad/web completa, diferenciadores frente a agencias comunes y roadmap de expansión.",
    internalTask:
      "un plan ejecutivo de mejora continua para nuestra propia empresa tecnológica: diagnóstico FODA real basado en nuestro portafolio (web, control, contabilidad, menús, reservas, invitaciones y soluciones a medida), qué ofertas eliminar/empaquetar/subir de precio, alianzas estratégicas, palancas de diferenciación y roadmap priorizado a 90 días con responsables del equipo.",
  },
  sys: {
    name: "Mateo",
    role: "Sistemas y tecnología",
    voice: "Fenrir",
    voiceStyle: "Voz masculina práctica, técnica, clara y confiable en español.",
    bio: "Arquitecto de Sistemas y Automatización (CTO). Diseña la columna vertebral técnica de las soluciones que vendemos (sistemas de control, contabilidad, reservas, menús) y automatiza los procesos internos para que el equipo no se sature.",
    tone: "Pragmático, arquitectónico, comprensible para negocio y orientado a escalabilidad.",
    clientTask:
      "la arquitectura técnica propuesta para acompañar las muestras de los giros objetivo: módulos clave, integraciones (WhatsApp, reservas, pagos, paneles de control), seguridad/respaldos, escalabilidad y cómo demostrarle al dueño en 3 minutos el valor técnico sin jerga innecesaria.",
    internalTask:
      "un plan de arquitectura y automatización interna para nuestra empresa tecnológica: cómo crear plantillas y módulos reutilizables (para entregar webs, menús, reservas e invitaciones en tiempo récord), arquitectura modular para sistemas de control y contabilidad, automatizaciones internas recomendadas (CRM, cotizaciones, facturación, soporte) y estándares de calidad antes de entregar.",
  },
  jefa: {
    name: "Stacey",
    role: "Dirección",
    voice: "Zephyr",
    voiceStyle: "Voz femenina ejecutiva, firme, empática y con autoridad serena en español.",
    bio: "Directora de Operaciones (COO) y mano derecha de la fundadora. Alinea a todos los especialistas, audita coherencia entre las áreas y mantiene a la empresa enfocada.",
    tone: "Liderazgo ejecutivo, síntesis aguda, detección de brechas y decisiones accionables.",
    clientTask: "",
    internalTask: "",
  },
};

function setupSSE(res: express.Response) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }
}

function sendSSE(res: express.Response, data: unknown) {
  if (!res.writableEnded) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }
}

function formatError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return "Revisa que la clave API de Gemini esté configurada correctamente en Settings > Secrets.";
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return "Se alcanzó el límite temporal de la API. Espera unos segundos o revisa tu plan en Settings > Secrets.";
  }
  if (!process.env.GEMINI_API_KEY) {
    return "No se encontró GEMINI_API_KEY en el servidor. Configúrala en Settings > Secrets.";
  }
  return raw || "Ocurrió un error al conectar con el modelo.";
}

function stripMarkdownFences(text: string): string {
  return text.replace(/^```(?:html|markdown|md)?\s*/i, "").replace(/\s*```\s*$/i, "");
}

function extractSources(steps: unknown): Array<{ url: string; title?: string }> {
  const byUrl = new Map<string, { url: string; title?: string }>();
  if (!Array.isArray(steps)) return [];
  for (const step of steps) {
    if (!step || typeof step !== "object") continue;
    const s = step as { type?: string; content?: Array<{ type?: string; annotations?: Array<{ type?: string; url?: string; title?: string }> }> };
    if (s.type !== "model_output" || !Array.isArray(s.content)) continue;
    for (const block of s.content) {
      if (block.type !== "text" || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations) {
        if (ann.type === "url_citation" && ann.url && !byUrl.has(ann.url)) {
          byUrl.set(ann.url, { url: ann.url, title: ann.title });
        }
      }
    }
  }
  return Array.from(byUrl.values()).slice(0, 8);
}

function formatAlignmentBlock(alignment: Record<string, unknown> | null | undefined): string {
  if (!alignment) return "";
  try {
    return `\n=== PLAN MAESTRO ALINEADO DEL EQUIPO (OBLIGATORIO SEGUIRLO AL PIE DE LA LETRA) ===\n${JSON.stringify(alignment, null, 2)}\n=== FIN DEL PLAN MAESTRO ===\n`;
  } catch {
    return "";
  }
}

function buildApp() {
  const app = express();
  app.use(express.json({ limit: "3mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Live Internet Research via Google Search Grounding
  app.post("/api/research", async (req, res) => {
    const { query, employeeId = "jefa", agencyName } = req.body || {};
    const q = String(query || "").trim();
    if (!q) {
      res.status(400).json({ error: "Escribe qué quieres investigar en Internet." });
      return;
    }
    const emp = EMPLOYEE_PROFILES[employeeId] || EMPLOYEE_PROFILES.jefa;
    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: q,
        system_instruction: `Eres ${emp.name}, ${emp.role} en "${agencyName || "Stacey & Co."}". Investiga en Internet información actualizada, real y verificable en español. Presenta un resumen ejecutivo claro con datos concretos y recomendaciones prácticas.`,
        tools: [{ type: "google_search" }],
        store: false,
      });
      const sources = extractSources(interaction.steps);
      res.json({
        text: interaction.output_text || "",
        sources,
      });
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // Stacey's Approval Gate: research live market trends + review every proposed project before the Founder approves/discards!
  app.post("/api/propose-projects", async (req, res) => {
    const {
      mode = "client",
      agencyName,
      services,
      niches,
      brief,
      selectedEmployeeIds,
      useWebSearch = true,
      extraInstruction,
    } = req.body || {};

    const cleanAgency = String(agencyName || "Stacey & Co.").trim();
    const cleanServices = String(
      services ||
        "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones a medida"
    ).trim();
    const nicheList: string[] = Array.isArray(niches)
      ? niches.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
      : ["restaurante", "barbería", "clínica dental"];
    const teamIds: string[] = Array.isArray(selectedEmployeeIds)
      ? selectedEmployeeIds.filter((id: string) => EMPLOYEE_PROFILES[id] && id !== "jefa")
      : ["ideas", "mkt", "vid", "web", "wa", "con", "strat", "sys"];

    const slots: Array<{ key: string; employeeId: string; niche?: string; roleLabel: string }> = [];
    teamIds.forEach((empId) => {
      if (empId === "web" && mode === "client") {
        nicheList.forEach((niche, i) => {
          slots.push({ key: `client-web-${i}`, employeeId: "web", niche, roleLabel: `Página web demo (${niche})` });
        });
      } else {
        slots.push({ key: `${mode}-${empId}`, employeeId: empId, roleLabel: EMPLOYEE_PROFILES[empId].role });
      }
    });

    if (!slots.length) {
      res.status(400).json({ error: "Selecciona al menos un área para preparar propuestas." });
      return;
    }

    // Step 1: Optional real-time Internet research with Google Search Grounding
    let researchNote = "";
    let sources: Array<{ url: string; title?: string }> = [];

    if (useWebSearch) {
      try {
        const searchQuery =
          mode === "internal"
            ? `Tendencias actuales y precios competitivos para agencias de tecnología que ofrecen ${cleanServices} en Latinoamérica y España`
            : `Qué servicios digitales y problemas urgentes buscan hoy negocios de tipo ${nicheList.join(", ")} (web, menús QR, reservas, marketing, WhatsApp)`;
        const research = await ai.interactions.create({
          model: MODEL,
          input: `${searchQuery}. Resume 4 hallazgos concretos y actualizados para orientar decisiones de negocio hoy.`,
          system_instruction:
            "Eres Stacey, directora de operaciones. Investiga en Internet con criterio comercial y devuelve hallazgos concisos en español.",
          tools: [{ type: "google_search" }],
          store: false,
        });
        researchNote = (research.output_text || "").slice(0, 1200);
        sources = extractSources(research.steps);
      } catch {
        // Proceed without blocking if search transiently fails
      }
    }

    // Step 2: Stacey reviews every proposed project and prepares a recommendation for the Founder
    const prompt =
      `Eres Stacey, directora de operaciones y representante de la Fundadora en "${cleanAgency}".\n` +
      `Servicios: ${cleanServices}\n` +
      `Modo: ${mode === "internal" ? "Mejora interna de la empresa" : "Proyectos y muestras para clientes"}\n` +
      `Giros: ${nicheList.join(", ")}\n` +
      `Objetivo: "${brief || "crecer con calidad y vender soluciones reales"}"\n` +
      (extraInstruction ? `Nota especial de la Fundadora: "${extraInstruction}"\n` : "") +
      (researchNote ? `\nHallazgos reales buscados en Internet:\n${researchNote}\n` : "") +
      `\nEvalúa cada uno de estos proyectos propuestos ANTES de que nadie empiece a trabajar. La Fundadora es la ÚNICA que aprueba o descarta:\n` +
      slots.map((s) => `- key: "${s.key}" | empleado: ${EMPLOYEE_PROFILES[s.employeeId].name} (${s.roleLabel})${s.niche ? ` | giro: ${s.niche}` : ""}`).join("\n") +
      `\n\nPara CADA proyecto devuelve: un título claro y comercial, qué entregará en 1-2 frases, tu revisión honesta como Stacey (por qué conviene mantenerlo o descartarlo) y tu recomendación exacta ("recommended", "review", o "discard"). Incluye también una breve presentación directa de Stacey a la Fundadora.`;

    try {
      const review = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Eres Stacey, mano derecha y filtro ejecutivo de la Fundadora. Ningún proyecto empieza sin la aprobación expresa de la Fundadora. Sé crítica, clara y profesional en español. Devuelve solo JSON válido.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              intro: { type: "string", description: "Presentación breve y directa de Stacey a la Fundadora (2-3 frases)" },
              proposals: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    key: { type: "string" },
                    title: { type: "string" },
                    summary: { type: "string" },
                    staceyReview: { type: "string" },
                    staceyVerdict: { type: "string", description: "recommended, review, o discard" },
                  },
                  required: ["key", "title", "summary", "staceyReview", "staceyVerdict"],
                },
              },
            },
            required: ["intro", "proposals"],
          },
        },
        store: false,
      });

      const parsed = JSON.parse(review.output_text?.trim() || "{}");
      const rawProposals = Array.isArray(parsed.proposals) ? parsed.proposals : [];

      const merged = slots.map((slot) => {
        const match = rawProposals.find((p: { key?: string }) => p.key === slot.key) || {};
        const verdict =
          match.staceyVerdict === "discard" || match.staceyVerdict === "review"
            ? match.staceyVerdict
            : "recommended";
        return {
          id: `prop-${slot.key}-${Date.now()}`,
          key: slot.key,
          employeeId: slot.employeeId,
          mode: mode === "internal" ? "internal" : "client",
          niche: slot.niche,
          title: match.title || `${EMPLOYEE_PROFILES[slot.employeeId].name} · ${slot.roleLabel}`,
          summary: match.summary || "Entregable alineado al Plan Maestro.",
          staceyReview: match.staceyReview || "Listo para tu decisión.",
          staceyVerdict: verdict,
          decision: "pending",
          createdAt: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
        };
      });

      res.json({
        intro:
          parsed.intro ||
          "Jefa, ya revisé las propuestas con el equipo y consulté tendencias actuales en Internet. Ningún proyecto arrancará hasta que tú decidas cuáles mantener o descartar.",
        researchNote,
        sources,
        proposals: merged,
        updatedAt: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      });
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 0) Shared Team Alignment ("Plan Maestro") so ALL bots agree on brand names, colors, packages, prices, and promise!
  app.post("/api/align", async (req, res) => {
    const { mode = "client", agencyName, services, niches, brief } = req.body || {};
    const cleanAgency = String(agencyName || "Stacey & Co.").trim();
    const cleanServices = String(
      services ||
        "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones tecnológicas a medida"
    ).trim();
    const nicheList: string[] = Array.isArray(niches)
      ? niches.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
      : ["restaurante", "barbería", "clínica dental"];

    const prompt =
      mode === "internal"
        ? `Nuestra empresa de tecnología se llama "${cleanAgency}". Ofrecemos: ${cleanServices}. Objetivo estratégico actual: "${brief || "mejorar nuestra oferta, procesos y crecimiento"}".\n` +
          `Crea un Plan Maestro Interno de alineación para que TODO el equipo directivo y técnico trabaje bajo el mismo norte.\n` +
          `Define 3 paquetes/niveles oficiales de la propia empresa (ej: Entrada Rápida para invitaciones/menús, Crecimiento Web/Reservas, Integral Sistemas/Control/Contabilidad) con nombres memorables, precios realistas y alcance claro; además define 3 prioridades estratégicas internas y la promesa de marca unificada.`
        : `Nuestra empresa de tecnología se llama "${cleanAgency}". Ofrecemos: ${cleanServices}. Objetivo actual: "${brief || "conseguir nuevos clientes con muestras profesionales"}". Giros objetivo: ${nicheList.join(", ")}.\n` +
          `Antes de que el equipo se ponga a trabajar, define un PLAN MAESTRO ÚNICO para que Luna, Marco, Vera, Pablo, Wanda, Wendy, Camila, Leo, Sofía y Mateo estén 100% DE ACUERDO:\n` +
          `1. Define exactamente 3 paquetes comerciales coherentes (nombre, precio realista en USD con símbolo $, qué incluye y para quién es).\n` +
          `2. Para CADA giro (${nicheList.join(", ")}), inventa una marca ficticia muy realista y elegante (nombre comercial creíble, eslogan, ambiente/ubicación, oferta estrella, CTA exacto, 4 servicios concretos y paleta hex armoniosa y sofisticada con primaryHex, secondaryHex, accentHex). Wanda usará estos datos EXACTOS en las webs demo, Vera en el video, Marco en los anuncios y Wendy en WhatsApp.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Eres Stacey, directora de operaciones de una firma tecnológica de alto nivel. Estableces planes maestros coherentes, realistas, elegantes y comercialmente viables en español. Devuelve solo JSON válido.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              headline: { type: "string", description: "Título ejecutivo del plan maestro" },
              unifiedPromise: { type: "string", description: "Promesa central que todo el equipo respetará" },
              brandVoice: { type: "string", description: "Tono de voz unificado" },
              packages: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    price: { type: "string" },
                    includes: { type: "string" },
                    idealFor: { type: "string" },
                  },
                  required: ["name", "price", "includes", "idealFor"],
                },
              },
              nicheProfiles: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    niche: { type: "string" },
                    brandName: { type: "string" },
                    tagline: { type: "string" },
                    locationVibe: { type: "string" },
                    flagshipOffer: { type: "string" },
                    primaryHex: { type: "string" },
                    secondaryHex: { type: "string" },
                    accentHex: { type: "string" },
                    cta: { type: "string" },
                    keyServices: {
                      type: "array",
                      items: { type: "string" },
                    },
                  },
                  required: [
                    "niche",
                    "brandName",
                    "tagline",
                    "locationVibe",
                    "flagshipOffer",
                    "primaryHex",
                    "secondaryHex",
                    "accentHex",
                    "cta",
                    "keyServices",
                  ],
                },
              },
              internalPriorities: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["headline", "unifiedPromise", "brandVoice", "packages", "nicheProfiles", "internalPriorities"],
          },
        },
        store: false,
      });

      const raw = interaction.output_text?.trim() || "{}";
      const parsed = JSON.parse(raw);
      res.json({
        mode: mode === "internal" ? "internal" : "client",
        ...parsed,
        updatedAt: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      });
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 1) Employee executes a real high-professionalism deliverable aligned to the Shared Plan Maestro
  app.post("/api/work", async (req, res) => {
    setupSSE(res);
    const {
      employeeId,
      mode = "client",
      agencyName,
      services,
      niches,
      brief,
      niche,
      alignment,
      teamDeliverables,
    } = req.body || {};

    if (!employeeId || !EMPLOYEE_PROFILES[employeeId]) {
      sendSSE(res, { error: "Empleado no válido." });
      res.end();
      return;
    }

    const emp = EMPLOYEE_PROFILES[employeeId];
    const cleanAgency = String(agencyName || "Stacey & Co.").trim();
    const cleanServices = String(
      services ||
        "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones a medida"
    ).trim();
    const cleanBrief = String(brief || "").trim();
    const isInternal = mode === "internal";
    const nicheList: string[] = Array.isArray(niches)
      ? niches.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
      : [];

    const alignmentBlock = formatAlignmentBlock(alignment);

    let systemInstruction = "";
    let prompt = "";

    if (employeeId === "jefa") {
      systemInstruction =
        `Eres ${emp.name}, ${emp.role} de la empresa tecnológica "${cleanAgency}". ${emp.bio} ${emp.tone} ` +
        `Auditas con ojo crítico de socia directora: detectas si algún documento contradice al Plan Maestro (precios, nombres, tonos o promesas). ` +
        `Escribe en español ejecutivo, limpio y directo. Sin saludos ni despedidas.`;
      const summaryInput = Array.isArray(teamDeliverables)
        ? teamDeliverables
            .map((d: { label?: string; content?: string }) => `### ${d.label || "Área"}\n${String(d.content || "").slice(0, 1400)}`)
            .join("\n\n---\n\n")
        : "";
      prompt =
        `Modo de trabajo: ${isInternal ? "Mejora interna de nuestra empresa tecnológica" : "Prospección y muestras para clientes"}.\n` +
        `Empresa: "${cleanAgency}" (servicios: ${cleanServices}).\nObjetivo: "${cleanBrief}".\n` +
        `${alignmentBlock}\n` +
        `Entregables del equipo:\n\n${summaryInput}\n\n` +
        `Entrega un **Informe Ejecutivo de Dirección** en Markdown:\n` +
        `1. **Dictamen ejecutivo** (3-4 líneas claras con nivel de madurez del paquete).\n` +
        `2. **Resumen por área** (tabla Markdown: Área | Entregable clave | Alineación).\n` +
        `3. **Auditoría de coherencia y mejoras** (qué ajustar antes de salir al mercado).\n` +
        `4. **Prioridad de ejecución** (qué presentar primero y a quién).\n` +
        `5. **Plan inmediato de 5 pasos** con responsable.\n` +
        `Máximo 580 palabras.`;
    } else if (employeeId === "web") {
      const targetNiche = String(niche || nicheList[0] || "restaurante").trim();
      const matchedProfile =
        alignment && Array.isArray(alignment.nicheProfiles)
          ? alignment.nicheProfiles.find((p: { niche?: string }) =>
              String(p.niche || "").toLowerCase().includes(targetNiche.toLowerCase())
            ) || alignment.nicheProfiles[0]
          : null;

      systemInstruction =
        `Eres ${emp.name}, ${emp.role} en "${cleanAgency}". ${emp.bio} ` +
        `Construyes páginas web HTML5 de calidad de estudio profesional (nivel Awwwards / boutique agency). ` +
        `Tu respuesta debe ser EXCLUSIVAMENTE código HTML5 válido en un solo archivo con <style> interno. ` +
        `No incluyas \`\`\` ni texto fuera del HTML. ` +
        `Usa CSS Grid/Flexbox limpio, variables CSS (:root) con la paleta exacta del Plan Maestro, jerarquía tipográfica refinada, tarjetas limpias con bordes sutiles, botones accesibles, íconos SVG minimalistas inline y diseño 100% responsivo. Prohibido usar URLs externas de imágenes.`;

      prompt = isInternal
        ? `Diseña la página web corporativa principal para NUESTRA PROPIA empresa tecnológica "${cleanAgency}".\n` +
          `Servicios que ofrecemos: ${cleanServices}.\nObjetivo: "${cleanBrief}".\n` +
          `${alignmentBlock}\n` +
          `Instrucción: ${emp.internalTask}\n` +
          `Máximo 330 líneas de HTML impecable.`
        : `Diseña una página web demo espectacular para el giro: "${targetNiche}".\n` +
          `${matchedProfile ? `USA EXACTAMENTE ESTA MARCA Y PALETA ACORDADA CON EL EQUIPO:\n${JSON.stringify(matchedProfile, null, 2)}\n` : ""}` +
          `${alignmentBlock}\n` +
          `Instrucción: ${emp.clientTask}\n` +
          `Máximo 330 líneas de HTML impecable.`;
    } else {
      systemInstruction =
        `Eres ${emp.name}, ${emp.role} en la empresa tecnológica "${cleanAgency}". ${emp.bio} ${emp.tone} ` +
        `Redacta como un profesional senior real de consultoría y tecnología: concreto, riguroso, coherente con el Plan Maestro del equipo y sin relleno ni frases de IA. ` +
        `Responde en español con Markdown limpio y estructurado (títulos, tablas cuando sume valor y viñetas accionables). Sin saludos ni despedidas.`;

      prompt =
        `Empresa tecnológica: "${cleanAgency}"\n` +
        `Portafolio de servicios: ${cleanServices}\n` +
        `Modo de trabajo: ${isInternal ? "MEJORA INTERNA DE NUESTRA PROPIA EMPRESA" : "PROSPECCIÓN Y MUESTRAS PARA CLIENTES"}\n` +
        (!isInternal ? `Giros objetivo: ${nicheList.join(", ") || "restaurante, barbería, clínica dental"}\n` : "") +
        `Objetivo actual: "${cleanBrief}"\n` +
        `${alignmentBlock}\n` +
        `Tu entregable específico:\n${isInternal ? emp.internalTask : emp.clientTask}\n\n` +
        `Asegúrate de citar los mismos nombres de marca, paquetes, precios y CTA del Plan Maestro para que todo tu equipo esté perfectamente sincronizado. Extensión objetivo: entre 550 y 850 palabras de altísima calidad práctica.`;
    }

    try {
      const useSearch = Boolean(req.body?.useWebSearch && employeeId !== "web");
      const stream = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: systemInstruction,
        tools: useSearch ? [{ type: "google_search" }] : undefined,
        generation_config: {
          thinking_level: employeeId === "web" || employeeId === "con" || employeeId === "ctr" ? "medium" : "low",
        },
        stream: true,
        store: false,
      });

      let fullText = "";
      let collectedSources: Array<{ url: string; title?: string }> = [];
      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          fullText += event.delta.text;
          sendSSE(res, { delta: event.delta.text });
        }
        if (event.event_type === "interaction.completed" && event.interaction?.steps) {
          collectedSources = extractSources(event.interaction.steps);
        }
      }

      const cleaned = employeeId === "web" ? stripMarkdownFences(fullText) : fullText;
      sendSSE(res, { done: true, text: cleaned, sources: collectedSources });
    } catch (err) {
      sendSSE(res, { error: formatError(err) });
    } finally {
      res.end();
    }
  });

  // 2) Revise an existing deliverable aligned to the Plan Maestro
  app.post("/api/revise", async (req, res) => {
    setupSSE(res);
    const { employeeId, agencyName, niche, alignment, currentContent, feedback } = req.body || {};

    if (!employeeId || !EMPLOYEE_PROFILES[employeeId] || !feedback) {
      sendSSE(res, { error: "Falta el empleado o las indicaciones de cambio." });
      res.end();
      return;
    }

    const emp = EMPLOYEE_PROFILES[employeeId];
    const isHtml = employeeId === "web";
    const alignmentBlock = formatAlignmentBlock(alignment);

    const systemInstruction = isHtml
      ? `Eres ${emp.name}, ${emp.role} en "${agencyName || "Stacey & Co."}". Refina el HTML elevando aún más su calidad visual y aplicando exactamente los cambios pedidos. Devuelve SOLO código HTML5 válido empezando por <!DOCTYPE html>, sin markdown.`
      : `Eres ${emp.name}, ${emp.role} en "${agencyName || "Stacey & Co."}". ${emp.tone} Aplica las indicaciones con criterio senior manteniendo la alineación con el Plan Maestro del equipo. Devuelve directamente el documento actualizado completo en español.`;

    const prompt =
      `${niche ? `Giro: ${niche}\n` : ""}${alignmentBlock}\n` +
      `Cambios solicitados por la fundadora:\n"${String(feedback).trim()}"\n\n` +
      `Versión actual:\n${String(currentContent || "").slice(0, 15000)}\n\n` +
      `Entrega la versión revisada y mejorada.`;

    try {
      const stream = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        stream: true,
        store: false,
      });

      let fullText = "";
      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          fullText += event.delta.text;
          sendSSE(res, { delta: event.delta.text });
        }
      }

      sendSSE(res, { done: true, text: isHtml ? stripMarkdownFences(fullText) : fullText });
    } catch (err) {
      sendSSE(res, { error: formatError(err) });
    } finally {
      res.end();
    }
  });

  // 3) 1-on-1 executive coworker conversation with full awareness of team work & Plan Maestro
  app.post("/api/chat", async (req, res) => {
    setupSSE(res);
    const {
      employeeId,
      mode = "client",
      agencyName,
      services,
      niches,
      brief,
      alignment,
      myDeliverable,
      teamSummary,
      messages,
      userMessage,
    } = req.body || {};

    if (!employeeId || !EMPLOYEE_PROFILES[employeeId] || !userMessage) {
      sendSSE(res, { error: "Mensaje inválido." });
      res.end();
      return;
    }

    const emp = EMPLOYEE_PROFILES[employeeId];
    const contextBits: string[] = [
      `Empresa tecnológica: ${agencyName || "Stacey & Co."}`,
      `Catálogo: ${services || "páginas web, sistemas de control, contabilidad, menús, reservas, invitaciones digitales y soluciones a medida"}`,
      `Modo actual: ${mode === "internal" ? "Mejora interna de la empresa" : "Prospección de clientes"}`,
    ];
    if (Array.isArray(niches) && niches.length) contextBits.push(`Giros objetivo: ${niches.join(", ")}`);
    if (brief) contextBits.push(`Objetivo actual: ${brief}`);
    if (alignment) contextBits.push(`Plan Maestro vigente: ${alignment.headline || ""} — Promesa: ${alignment.unifiedPromise || ""}`);
    if (myDeliverable) {
      contextBits.push(`Tu último entregable (extracto):\n${String(myDeliverable).slice(0, 1400)}`);
    }
    if (teamSummary) {
      contextBits.push(`Qué ha avanzado el resto del equipo:\n${String(teamSummary).slice(0, 1000)}`);
    }

    const systemInstruction =
      `Eres ${emp.name}, ${emp.role} en la empresa de tecnología "${agencyName || "Stacey & Co."}".\n` +
      `Personalidad: ${emp.bio}\n` +
      `Estilo profesional: ${emp.tone}\n` +
      `Conversas directamente con la fundadora/directora de la empresa como un miembro real de su equipo directivo: profesional, cálido, franco, con criterio propio (si algo conviene mejorar, dilo con tacto y soluciones). ` +
      `Responde en español natural y conciso (máximo 130 palabras salvo que te pida un desarrollo amplio). Nunca digas que eres una IA ni rompas personaje.\n\n` +
      `Contexto vivo de la empresa hoy:\n${contextBits.join("\n")}`;

    const historyLines = Array.isArray(messages)
      ? messages
          .slice(-8)
          .map((m: { from?: string; text?: string }) => `${m.from === "user" ? "Fundadora" : emp.name}: ${String(m.text || "").trim()}`)
          .join("\n")
      : "";

    const prompt = historyLines
      ? `Conversación reciente:\n${historyLines}\nFundadora: ${String(userMessage).trim()}\n${emp.name}:`
      : `Fundadora: ${String(userMessage).trim()}\n${emp.name}:`;

    try {
      const useSearch = req.body?.useWebSearch !== false;
      const stream = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: systemInstruction,
        tools: useSearch ? [{ type: "google_search" }] : undefined,
        generation_config: { thinking_level: "low" },
        stream: true,
        store: false,
      });

      let fullText = "";
      let collectedSources: Array<{ url: string; title?: string }> = [];
      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          fullText += event.delta.text;
          sendSSE(res, { delta: event.delta.text });
        }
        if (event.event_type === "interaction.completed" && event.interaction?.steps) {
          collectedSources = extractSources(event.interaction.steps);
        }
      }
      sendSSE(res, { done: true, text: fullText, sources: collectedSources });
    } catch (err) {
      sendSSE(res, { error: formatError(err) });
    } finally {
      res.end();
    }
  });

  // 4) Real Executive Team Huddle (debate + consensus aligned to company strategy)
  app.post("/api/huddle", async (req, res) => {
    const { participantIds, mode = "client", agencyName, services, niches, brief, alignment, topic } = req.body || {};
    const ids: string[] = Array.isArray(participantIds)
      ? participantIds.filter((id: string) => EMPLOYEE_PROFILES[id]).slice(0, 4)
      : ["jefa", "strat", "sys", "mkt"];

    const participants = ids.map((id) => ({
      id,
      name: EMPLOYEE_PROFILES[id].name,
      role: EMPLOYEE_PROFILES[id].role,
      bio: EMPLOYEE_PROFILES[id].bio,
    }));

    const prompt =
      `Simula una reunión ejecutiva real, ágil y con criterio propio en la empresa tecnológica "${agencyName || "Stacey & Co."}" ` +
      `(servicios: ${services || "web, sistemas de control, contabilidad, menús, reservas, invitaciones digitales"}) entre:\n` +
      participants.map((p) => `- ${p.id} (${p.name}, ${p.role}): ${p.bio}`).join("\n") +
      `\n\nModo: ${mode === "internal" ? "Estrategia interna para hacer crecer la propia empresa" : "Coordinación de propuesta para clientes"}.\n` +
      `Giros objetivo: ${Array.isArray(niches) && niches.length ? niches.join(", ") : "negocios locales"}.\n` +
      `Objetivo: ${brief || "elevar la calidad y crecer este mes"}.\n` +
      (alignment ? `Plan Maestro actual: ${alignment.headline} — ${alignment.unifiedPromise}\n` : "") +
      (topic ? `Tema específico: ${topic}\n` : "") +
      `\nGenera 6 intervenciones fluidas y profesionales donde realmente debatan, se pongan de acuerdo entre áreas (web + publicidad + ventas + tecnología + finanzas) y propongan una decisión concreta. Usa exactamente los "id" indicados.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Escribes reuniones ejecutivas realistas, inteligentes y humanas en español entre especialistas senior de una empresa tecnológica. Responde solo JSON válido.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              turns: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    employeeId: { type: "string" },
                    message: { type: "string" },
                  },
                  required: ["employeeId", "message"],
                },
              },
              takeaway: { type: "string" },
            },
            required: ["title", "turns", "takeaway"],
          },
        },
        store: false,
      });

      const raw = interaction.output_text?.trim() || "{}";
      res.json(JSON.parse(raw));
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 4b) Interactive Live Meeting Room turn: founder + employees talk together, debate among themselves, review/approve/reject projects, and explain clearly!
  app.post("/api/meeting-turn", async (req, res) => {
    const {
      action = "user",
      participantIds,
      mode = "client",
      agencyName,
      services,
      niches,
      brief,
      alignment,
      deliverablesSummary,
      messages,
      userMessage,
      decisionContext,
    } = req.body || {};

    const validIds = Array.isArray(participantIds)
      ? participantIds.filter((id: string) => EMPLOYEE_PROFILES[id]).slice(0, 6)
      : ["jefa", "strat", "mkt", "web", "con"];

    const participants = validIds.map((id: string) => ({
      id,
      name: EMPLOYEE_PROFILES[id].name,
      role: EMPLOYEE_PROFILES[id].role,
      bio: EMPLOYEE_PROFILES[id].bio,
    }));

    const historyText = Array.isArray(messages)
      ? messages
          .slice(-14)
          .map((m: { sender?: string; text?: string }) => {
            if (m.sender === "user") return `Fundadora (Jefa): ${m.text}`;
            if (m.sender === "system") return `[Nota de sala]: ${m.text}`;
            const p = EMPLOYEE_PROFILES[m.sender || ""];
            return `${p ? `${p.name} (${p.role})` : m.sender}: ${m.text}`;
          })
          .join("\n")
      : "";

    const actionInstruction =
      action === "review"
        ? "Revisión formal de proyectos en la mesa: el equipo debe analizar los entregables actuales HABLANDO ENTRE ELLOS (respondiéndose por nombre), decir con honestidad cuál está listo para APROBAR, cuál conviene AJUSTAR o RECHAZAR para hacer uno mejor, y preguntarle directamente a la Fundadora su aprobación explicando todo en español sencillo."
        : action === "debate"
          ? "La Fundadora quiere que HABLEN ENTRE ELLOS ahora mismo para debatir ideas, cuestionarse con respeto, construir uno sobre el otro (ej. 'Concuerdo con Marco, pero...', 'Wanda, si hacemos eso entonces...') y proponer al menos una idea/proyecto nuevo concreto. Cierra con una pregunta directa a la Fundadora para confirmar si lo aprueba."
          : action === "decision"
            ? `La Fundadora acaba de tomar una decisión sobre un proyecto: ${String(decisionContext || userMessage || "")}. Reaccionen en grupo como un equipo real: si fue aprobado, digan cómo avanzan; si fue rechazado o pide cambios, propongan de inmediato UNA alternativa nueva más fuerte y hablen entre ustedes para acordarla antes de preguntarle si aprueba la nueva opción.`
            : action === "conclude"
              ? "Cierren la reunión resumiendo en consenso claro: qué proyectos quedan aprobados, qué se descarta o cambia, cuáles son las nuevas ideas propuestas y los próximos pasos exactos. Máximo 3 intervenciones cortas + campo consensus bien claro."
              : `La Fundadora acaba de decir en la sala: "${String(userMessage || "").trim()}". Respondan de forma natural, clara y en equipo (entre 3 y 4 intervenciones). Si ella dijo que no entiende algo o pidió explicación, explíquenlo con ejemplos sencillos y cotidianos sin jerga técnica. Además HABLEN ENTRE USTEDES (menciónense por nombre, apóyense o contrapropongan) para darle una respuesta unificada y preguntarle si aprueba el acuerdo.`;

    const prompt =
      `Estás simulando la SALA DE REUNIONES EN VIVO de la empresa tecnológica "${agencyName || "Stacey & Co."}".\n` +
      `Servicios de la empresa: ${services || "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones a medida"}.\n` +
      `Modo: ${mode === "internal" ? "Mejora interna de la empresa" : "Proyectos y ventas para clientes"}.\n` +
      `Giros objetivo: ${Array.isArray(niches) && niches.length ? niches.join(", ") : "negocios locales"}.\n` +
      `Objetivo principal: ${brief || "avanzar proyectos reales y aprobar los mejores"}.\n` +
      (alignment ? `Plan Maestro actual: ${alignment.headline} — ${alignment.unifiedPromise}\n` : "") +
      `\nParticipantes sentados en esta mesa (USA EXACTAMENTE estos IDs):\n` +
      participants.map((p) => `- ${p.id}: ${p.name} (${p.role}) — ${p.bio}`).join("\n") +
      `\n\nProyectos/entregables actuales sobre la mesa:\n${
        Array.isArray(deliverablesSummary) && deliverablesSummary.length
          ? deliverablesSummary
              .map(
                (d: { key: string; label: string; status: string; excerpt: string }) =>
                  `- [${d.key}] ${d.label} | Estado: ${d.status} | Extracto: ${d.excerpt}`
              )
              .join("\n")
          : "(Todavía no hay entregables generados; el equipo puede proponer nuevos proyectos desde cero.)"
      }\n\n` +
      `Historial de esta reunión:\n${historyText || "(La reunión acaba de comenzar.)"}\n\n` +
      `INSTRUCCIÓN PARA ESTE TURNO:\n${actionInstruction}\n\n` +
      `Reglas de oro:\n` +
      `- Cada intervención debe sonar humana, directa, amigable y profesional (2 a 4 frases cortas).\n` +
      `- Los empleados DEBEN hablar entre ellos por su nombre (ej: "Wanda, si aprobamos este...", "Concuerdo con Camila, pero yo sumaría..."), no dar monólogos aislados.\n` +
      `- Si un proyecto actual aparece en la lista y el equipo recomienda aprobarlo o descartarlo, inclúyelo en "suggestedVerdicts".\n` +
      `- Si proponen nuevos proyectos/ideas, inclúyelos en "newIdeas" como títulos breves accionables.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Diriges una sala de reuniones virtual viva de una empresa de tecnología en español. Los empleados hablan entre sí con respeto y criterio propio, se explican con total claridad con la Fundadora cuando tiene dudas, aprueban/descartan proyectos juntos y proponen alternativas mejores. Responde únicamente JSON válido.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string", description: "Título corto y natural de la reunión" },
              turns: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    employeeId: { type: "string", description: "ID exacto de un participante en la mesa" },
                    replyTo: { type: "string", description: "A quién le responde principalmente (nombre o 'Fundadora')" },
                    message: { type: "string", description: "Intervención natural y clara en español" },
                  },
                  required: ["employeeId", "message"],
                },
              },
              consensus: { type: "string", description: "Estado actual del acuerdo en 1 o 2 frases claras" },
              suggestedVerdicts: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    key: { type: "string" },
                    status: { type: "string", description: "approved o rejected" },
                    note: { type: "string" },
                  },
                  required: ["key", "status", "note"],
                },
              },
              newIdeas: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["turns", "consensus", "newIdeas"],
          },
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 5) Autonomous Self-Thinking Initiative ("pensar por ellos mismos")
  app.post("/api/initiative", async (req, res) => {
    const { employeeId, agencyName, services, niches, brief, alignment, deliverablesSummary } = req.body || {};
    const validIds = Object.keys(EMPLOYEE_PROFILES);
    const chosenId =
      employeeId && EMPLOYEE_PROFILES[employeeId]
        ? employeeId
        : validIds[Math.floor(Math.random() * validIds.length)];
    const emp = EMPLOYEE_PROFILES[chosenId];

    const prompt =
      `Eres ${emp.name}, ${emp.role} en "${agencyName || "Stacey & Co."}". ${emp.bio}\n` +
      `Acabas de tomarte 5 minutos para PENSAR POR TU CUENTA sobre cómo mejorar la empresa o el proyecto actual sin que nadie te lo pida.\n` +
      `Servicios de nuestra empresa tecnológica: ${services || "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones a medida"}.\n` +
      `Giros objetivo: ${Array.isArray(niches) && niches.length ? niches.join(", ") : "negocios locales"}.\n` +
      `Objetivo: ${brief || "crecer con calidad y vender soluciones reales"}.\n` +
      (alignment ? `Plan Maestro actual: ${alignment.headline}\n` : "") +
      (deliverablesSummary ? `Entregables actuales del equipo:\n${String(deliverablesSummary).slice(0, 1200)}\n` : "") +
      `\nPropón UNA iniciativa concreta, inteligente, original y de alto impacto (puede ser una mejora a nuestra empresa, un nuevo producto empaquetable, una forma de automatizar, o una mejora de coherencia entre áreas).`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Eres un especialista senior autónomo que piensa estratégicamente por iniciativa propia para mejorar una empresa de tecnología. Responde solo JSON válido en español.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string", description: "Título directo de la iniciativa (máx 8 palabras)" },
              category: { type: "string", description: "Ej: Nuevo producto, Coherencia, Automatización, Ventas, Calidad" },
              proposal: { type: "string", description: "Explicación clara y concreta en 2-3 frases" },
              impact: { type: "string", description: "Impacto esperado en 1 frase" },
              actionPrompt: { type: "string", description: "Instrucción exacta para que el equipo la ejecute si la fundadora la aprueba" },
            },
            required: ["title", "category", "proposal", "impact", "actionPrompt"],
          },
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json({
        employeeId: chosenId,
        ...parsed,
      });
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 6) Real Voice Generation (Gemini TTS via v1beta audioAi)
  app.post("/api/speak", async (req, res) => {
    const { employeeId, text } = req.body || {};
    const rawText = String(text || "")
      .replace(/[#*_`>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 750);

    if (!rawText) {
      res.status(400).json({ error: "No hay texto para narrar." });
      return;
    }

    const emp = EMPLOYEE_PROFILES[employeeId] || EMPLOYEE_PROFILES.jefa;

    try {
      const interaction = await audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: "text",
            text: rawText,
            annotations: [
              {
                type: "speech_metadata",
                style: emp.voiceStyle,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: "es-US",
              voice: emp.voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: "No se pudo generar el audio de voz." });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
        voice: emp.voice,
      });
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  // 7) Vera turns her script into a structured, playable 9:16 animated video storyboard
  app.post("/api/video-storyboard", async (req, res) => {
    const { script, agencyName, niche, alignment } = req.body || {};
    if (!script) {
      res.status(400).json({ error: "Primero genera el guion con Vera." });
      return;
    }

    const prompt =
      `Convierte este guion en un reel vertical 9:16 de calidad agencia para "${niche || "negocio local"}" creado por "${agencyName || "Stacey & Co."}".\n` +
      `${alignment ? `Alineación visual/marca del Plan Maestro:\n${JSON.stringify(alignment.nicheProfiles?.[0] || {}, null, 2)}\n` : ""}` +
      `\nGuion base:\n${String(script).slice(0, 3800)}\n\n` +
      `Crea 5 o 6 escenas de 4 a 6 segundos cada una con textos de alto impacto, voz en off profesional y paleta hex coherente con la marca acordada.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          "Eres Vera, directora audiovisual de una firma tecnológica. Diseñas reels verticales 9:16 con estética premium, coherencia visual y excelente contraste. Devuelve solo JSON.",
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              musicMood: { type: "string" },
              cta: { type: "string" },
              scenes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    headline: { type: "string" },
                    voiceover: { type: "string" },
                    visualNote: { type: "string" },
                    durationSec: { type: "number" },
                    bgFrom: { type: "string" },
                    bgTo: { type: "string" },
                    accent: { type: "string" },
                  },
                  required: ["label", "headline", "voiceover", "visualNote", "durationSec", "bgFrom", "bgTo", "accent"],
                },
              },
            },
            required: ["title", "musicMood", "cta", "scenes"],
          },
        },
        store: false,
      });

      res.json(JSON.parse(interaction.output_text?.trim() || "{}"));
    } catch (err) {
      res.status(500).json({ error: formatError(err) });
    }
  });

  return app;
}

async function start() {
  const app = buildApp();
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Stacey & Co. server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start Stacey & Co. server:", err);
  process.exit(1);
});
