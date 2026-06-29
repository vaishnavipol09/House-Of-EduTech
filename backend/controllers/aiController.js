const generateSummary = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        message: "Content is required",
      });
    }

    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${process.env.HUGGING_FACE_API_KEY}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          inputs: content,
        }),
      }
    );

    const data = await response.json();

    console.log(data);

    if (data.error) {
      return res.status(400).json({
        message: data.error,
      });
    }

    res.json({
      summary: data[0]?.summary_text || "No summary generated",
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "AI Error",
    });
  }
};

module.exports = {generateSummary,};
