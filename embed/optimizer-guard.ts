// Vercel BotID for the static Prompt Optimizer page. Localhost has no BotID service.
import { initBotId } from "botid/client/core";

if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))
  initBotId({ protect: [{ path: "/api/optimize-prompt", method: "POST" }] });
