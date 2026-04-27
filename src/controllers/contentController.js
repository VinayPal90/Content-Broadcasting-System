import pool from '../utils/db.js';

export const uploadContent = async (req, res) => {
    // Multer ne image save karke details req.file mein daal di hain
    // Aur baaki text data req.body mein hai
    const { title, description, subject, start_time, end_time, duration } = req.body;
    const file = req.file;
    const teacherId = req.user.id; // Ye authMiddleware se aayega

    // 1. Basic Validation
    if (!file) {
        return res.status(400).json({ error: "File is required (JPG, PNG, GIF only)" });
    }
    if (!title || !subject) {
        return res.status(400).json({ error: "Title and Subject are mandatory fields" });
    }

    // Ek database client nikaalo transaction ke liye
    const client = await pool.connect();

    try {
        // Transaction Start
        await client.query('BEGIN');

        // 2. Insert into Content Table (Status default 'pending' rahega DB ke hisaab se)
        const contentInsertQuery = `
            INSERT INTO content (title, description, subject, file_url, file_type, file_size, uploaded_by) 
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
        `;
        const contentValues = [title, description, subject, file.path, file.mimetype, file.size, teacherId];
        const contentResult = await client.query(contentInsertQuery, contentValues);
        const newContentId = contentResult.rows[0].id;

        // 3. Scheduling Logic (Agar teacher ne time aur duration diya hai)
        if (start_time && end_time && duration) {
            // Check karo ki is subject ka pehle se koi Slot bana hai ya nahi
            let slotId;
            const slotCheck = await client.query('SELECT id FROM content_slots WHERE subject = $1', [subject]);
            
            if (slotCheck.rows.length > 0) {
                slotId = slotCheck.rows[0].id;
            } else {
                // Naya slot banao is subject ke liye
                const newSlot = await client.query('INSERT INTO content_slots (subject) VALUES ($1) RETURNING id', [subject]);
                slotId = newSlot.rows[0].id;
            }

            // Find max rotation order for this slot so we can put this new item at the end of the queue
            const orderCheck = await client.query('SELECT COALESCE(MAX(rotation_order), 0) as max_order FROM content_schedule WHERE slot_id = $1', [slotId]);
            const nextOrder = parseInt(orderCheck.rows[0].max_order) + 1;

            // Insert into Schedule Table
            const scheduleInsertQuery = `
                INSERT INTO content_schedule (content_id, slot_id, rotation_order, duration, start_time, end_time)
                VALUES ($1, $2, $3, $4, $5, $6)
            `;
            await client.query(scheduleInsertQuery, [newContentId, slotId, nextOrder, duration, start_time, end_time]);
        }

        // Transaction Commit (Sab sahi raha, ab data permanent save kar do)
        await client.query('COMMIT');

        res.status(201).json({ 
            message: "Content uploaded successfully and is pending approval.",
            content_id: newContentId 
        });

    } catch (error) {
        // Agar kuch error aaya, toh jo bhi adha-adhura data save hua tha usko undo (rollback) kar do
        await client.query('ROLLBACK');
        console.error("Upload Error:", error.message);
        res.status(500).json({ error: "Server error during content upload" });
    } finally {
        // Client ko wapas pool mein daal do
        client.release();
    }
};


// 1. Get all pending content (Only for Principal)
export const getPendingContent = async (req, res) => {
    try {
        // Hum JOIN ka use kar rahe hain taaki Teacher ka ID nahi, uska actual Naam mile
        const query = `
            SELECT c.id, c.title, c.subject, c.file_url, c.file_type, u.name as teacher_name, c.created_at
            FROM content c
            JOIN users u ON c.uploaded_by = u.id
            WHERE c.status = 'pending'
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);
        
        res.status(200).json({
            message: "Pending content fetched successfully",
            count: result.rowCount,
            data: result.rows
        });
    } catch (error) {
        console.error("Fetch Pending Content Error:", error.message);
        res.status(500).json({ error: "Server error while fetching pending content" });
    }
};

// 2. Approve or Reject content (Only for Principal)
export const reviewContent = async (req, res) => {
    const { id } = req.params; // Content ki ID URL se aayegi (e.g., /review/1)
    const { action, rejection_reason } = req.body; // 'approve' ya 'reject'
    const principalId = req.user.id; // Token se principal ki ID milegi

    // Validation
    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ error: "Action must be either 'approve' or 'reject'" });
    }

    // Agar reject kar raha hai, toh reason dena zaroori hai (PDF Requirement)
    if (action === 'reject' && !rejection_reason) {
        return res.status(400).json({ error: "Rejection reason is required when rejecting content" });
    }

    try {
        const status = action === 'approve' ? 'approved' : 'rejected';
        const approvedAt = action === 'approve' ? new Date() : null; 

        // Database Update Query
        const updateQuery = `
            UPDATE content
            SET status = $1, rejection_reason = $2, approved_by = $3, approved_at = $4
            WHERE id = $5 RETURNING id, title, status
        `;
        const values = [
            status, 
            action === 'reject' ? rejection_reason : null, 
            principalId, 
            approvedAt, 
            id
        ];

        const result = await pool.query(updateQuery, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Content not found" });
        }

        res.status(200).json({ 
            message: `Content ${status} successfully`, 
            content: result.rows[0] 
        });

    } catch (error) {
        console.error("Review Content Error:", error.message);
        res.status(500).json({ error: "Server error while reviewing content" });
    }
};