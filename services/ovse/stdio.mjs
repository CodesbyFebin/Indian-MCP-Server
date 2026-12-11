import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createVerificationServer } from "../../lib/ovse/verification.mjs";

serveStdio(createVerificationServer);
