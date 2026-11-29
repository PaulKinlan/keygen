import { render } from "preact";
import Algorithm from "./islands/Algorithm.tsx";

const root = document.getElementById("app");
if (root) {
  root.replaceChildren();
  render(<Algorithm algorithm="HMAC" />, root);
}
