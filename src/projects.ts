// Imported from liambakk/portfolio at a2b513ba4ea2df6f3f977685df53086868f45cec.
// Iris was added from the desktop project and the LBS StartHub HackLBS 2026 recap.
import studies from "./case-studies.json";
export const projects = studies;
export const folders = projects.map(({ name, slug }) => ({ name, slug }));
