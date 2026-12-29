// Rule-based handoff structuring. NOT diagnosis: it only surfaces words the
// patient actually signed/selected so a clinician can act faster.
const SYMPTOMS = ["chest pain","shortness of breath","difficulty breathing","fever","headache","dizziness","nausea","vomiting","stomach pain","back pain","bleeding","cough","sore throat","ear pain","tooth pain","rash","swelling","pain","allergy","pregnant","diabetes","asthma","seizure","faint","weakness","numbness"];
const RED_FLAGS = ["chest pain","shortness of breath","difficulty breathing","bleeding","seizure","faint","numbness","weakness"];
const BODY = ["head","chest","stomach","back","arm","leg","throat","ear","eye","tooth","hand","foot","neck","shoulder","knee"];

export function structureHandoff(text) {
  const t = " " + String(text || "").toLowerCase() + " ";
  const symptoms = SYMPTOMS.filter(s => t.includes(s));
  const body = BODY.filter(b => new RegExp(`\\b${b}\\b`).test(t));
  const redFlags = symptoms.filter(s => RED_FLAGS.includes(s));
  const durationMatch = t.match(/(\d+)\s*(hours|hour|days|day|weeks|week|minutes|minute)/);
  const severityMatch = t.match(/(\d{1,2})\s*(?:\/|out of)\s*10/);
  return {
    original: String(text || "").trim(),
    symptoms, bodyAreas: body, redFlags,
    urgency: redFlags.length ? "URGENT — flag to clinician immediately" : symptoms.length ? "Routine — clinician review" : "Unstructured — clinician to clarify",
    duration: durationMatch ? `${durationMatch[1]} ${durationMatch[2]}` : null,
    severity: severityMatch ? `${severityMatch[1]}/10` : null,
  };
}
export function handoffText(h) {
  return [
    `Patient signed: "${h.original}"`,
    `Urgency: ${h.urgency}`,
    h.symptoms.length ? `Mentioned: ${h.symptoms.join(", ")}` : null,
    h.bodyAreas.length ? `Body area: ${h.bodyAreas.join(", ")}` : null,
    h.duration ? `Duration: ${h.duration}` : null,
    h.severity ? `Severity: ${h.severity}` : null,
    "Structured by SignBridge from the patient's own words — not a diagnosis.",
  ].filter(Boolean).join("\n");
}
