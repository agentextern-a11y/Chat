import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import nodesRouter from "./nodes";
import bridgesRouter from "./bridges";
import messagesRouter from "./messages";
import federatedRouter from "./federated";
import transportRouter from "./transport";
import networkRouter from "./network";
import simulateRouter, { startSimulation } from "./simulate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(nodesRouter);
router.use(bridgesRouter);
router.use(messagesRouter);
router.use(federatedRouter);
router.use(transportRouter);
router.use(networkRouter);
router.use(simulateRouter);

// Start the live simulation
startSimulation();

export default router;
