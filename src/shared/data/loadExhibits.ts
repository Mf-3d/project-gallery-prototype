import exhibitsData from "./exhibits.json";
import { ExhibitsSchema } from "../domain/exhibits/ExhibitSchema";

export const exhibits = ExhibitsSchema.parse(exhibitsData);