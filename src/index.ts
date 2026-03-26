import { Hono } from "hono";
import { cors } from "hono/cors";
import { renderer } from "./renderer";
import { init as init_routes } from "./routes";
import { CommonMiddleware } from "./middleware/common.middleware";
import { Bindings } from "./types";

const app = new Hono<Bindings>();

app.use(CommonMiddleware.error);
app.use(CommonMiddleware.request);
app.use(renderer);
app.use(cors());

init_routes(app);

export default app;
