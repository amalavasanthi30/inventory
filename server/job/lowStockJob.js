
import cron from "node-cron";
import { sendLowStockEmailNotification } from "../controllers/email.js";

// DAILY LOW STOCK EMAIL JOB
export const startLowStockJob = () => {

    cron.schedule("40 16 * * *", async () => {

        console.log("Running daily low stock email job...");

        try {
            const result = await sendLowStockEmailNotification();

            console.log("Low stock job result:", result);

        } catch (error) {
            console.error("Low stock email job failed:", error.message);
        }

    }, {
        timezone: "Asia/Kolkata"
    });

    console.log("Low stock cron job scheduled for 4:40 PM daily.");
};
