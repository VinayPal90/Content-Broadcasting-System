import pool from '../utils/db.js';

export const getLiveContent = async (req, res) => {
    // API ka url aisa hoga: /content/live/maths
    const subject = req.params.subject.toLowerCase(); 

    try {
        // 1. Sabse pehle, us subject ke saare APPROVED aur SCHEDULED content nikaalo 
        // jinka start_time aur end_time abhi valid ho.
        // publicController.js mein is query ko update karo:
const query = `
    SELECT c.id, c.title, c.file_url, c.file_type, u.name as teacher_name, 
           cs.duration, cs.rotation_order
    FROM content c
    JOIN users u ON c.uploaded_by = u.id
    JOIN content_schedule cs ON c.id = cs.content_id
    WHERE LOWER(c.subject) = $1 
      AND c.status = 'approved'
      AND CURRENT_TIMESTAMP >= cs.start_time 
      AND CURRENT_TIMESTAMP <= cs.end_time
    ORDER BY cs.rotation_order ASC
`;
        
        const result = await pool.query(query, [subject]);
        const activeContents = result.rows;

        // EDGE CASE 1: No content available ya fir subject hi galat hai
        if (activeContents.length === 0) {
            return res.status(200).json({ message: "No content available" });
        }

        // 2. SCHEDULING LOGIC (Maths ka jaadu)
        // A. Total cycle duration nikalo (e.g., A(5m) + B(5m) = 10m)
        const totalCycleDurationMinutes = activeContents.reduce((total, item) => total + item.duration, 0);
        
        // B. Calculate total minutes passed since epoch (1 Jan 1970) taaki ek global reference point mile
        const now = new Date();
        const minutesSinceEpoch = Math.floor(now.getTime() / (1000 * 60));

        // C. Find the remainder (abhi hum cycle ke kis minute mein hain)
        const currentMinuteInCycle = minutesSinceEpoch % totalCycleDurationMinutes;

        // D. Determine which content is currently active
        let timeAccumulator = 0;
        let activeContentToDisplay = null;

        for (const item of activeContents) {
            // Agar mera current time is item ke slot ke andar girta hai
            if (currentMinuteInCycle >= timeAccumulator && currentMinuteInCycle < timeAccumulator + item.duration) {
                activeContentToDisplay = item;
                break;
            }
            timeAccumulator += item.duration; // Agle item ke liye time aage badhao
        }

        // EDGE CASE 2: Agar kisi reason se kuch nahi mila (though math ke hisaab se milna chahiye)
        if (!activeContentToDisplay) {
            return res.status(200).json({ message: "No content available" });
        }

        // 3. Final Output (Return only the single active content)
        res.status(200).json({
            message: "Live content fetched successfully",
            data: {
                title: activeContentToDisplay.title,
                teacher: activeContentToDisplay.teacher_name,
                file_url: activeContentToDisplay.file_url,
                file_type: activeContentToDisplay.file_type
            }
        });

    } catch (error) {
        console.error("Public Broadcast Error:", error.message);
        res.status(500).json({ error: "Server error during live broadcast" });
    }
};