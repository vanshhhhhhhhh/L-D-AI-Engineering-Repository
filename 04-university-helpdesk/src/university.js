// Fictional starter data from the brief. Kept separate from the user's question.
export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

export function listTopics() {
  return universityInformation.map((entry) => entry.topic);
}

function normalise(text) {
  return String(text).trim().toLowerCase().replace(/\s+/g, " ");
}

function singular(word) {
  return word.endsWith("s") ? word.slice(0, -1) : word;
}

/**
 * Plain JavaScript lookup, no AI involved.
 * Matches exactly first, then by prefix in either direction (exam -> examination,
 * fee -> fees), then by singular form (scholarships -> scholarship).
 */
export function lookupUniversityInformation(topic) {
  const query = typeof topic === "string" ? normalise(topic) : "";
  if (!query) {
    return { found: false, requestedTopic: query, availableTopics: listTopics() };
  }

  const match =
    universityInformation.find((e) => e.topic === query) ??
    universityInformation.find((e) => e.topic.startsWith(query) || query.startsWith(e.topic)) ??
    universityInformation.find((e) => singular(e.topic).startsWith(singular(query)));

  if (!match) {
    return { found: false, requestedTopic: query, availableTopics: listTopics() };
  }
  return { found: true, topic: match.topic, information: match.information };
}
