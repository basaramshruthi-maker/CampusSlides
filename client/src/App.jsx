import { useState, useEffect } from "react";
import "./App.css";
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function App() {useEffect(() => {
 fetch(API_BASE_URL + "/")
    .then((response) => response.text())
    .then((data) => console.log(data))
    .catch((error) => console.error("Backend error:", error));
}, []);
  const [page, setPage] = useState("home");
  const [slides, setSlides] = useState([]);
 const [approved, setApproved] = useState(false);

 const [formData, setFormData] = useState({
  studentName: "",
  studentId: "",
  department: "",
  courseTitle: "",
  topicTitle: "",
  presentationDate: "",
  slideCount: "13",
});

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  
async function generateSampleSlides(event) {
  event.preventDefault();

  try {
    const response = await fetch(
     API_BASE_URL + "/api/generate-content",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "AI content generation failed."
      );
    }

    setSlides(data.slides);
    setApproved(false);
    setPage("editor");

  } catch (error) {
    console.error("Content generation error:", error);
    alert(error.message);
  }
}

    

  function updateSlideTitle(index, value) {
    setSlides((previous) =>
      previous.map((slide, i) =>
        i === index ? { ...slide, title: value } : slide
      )
    );
    setApproved(false);
  }

  function updateBullet(slideIndex, bulletIndex, value) {
    setSlides((previous) =>
      previous.map((slide, i) =>
        i === slideIndex
          ? {
              ...slide,
              bullets: slide.bullets.map((bullet, j) =>
                j === bulletIndex ? value : bullet
              ),
            }
          : slide
      )
    );
    setApproved(false);
  }

  function addBullet(slideIndex) {
    setSlides((previous) =>
      previous.map((slide, i) =>
        i === slideIndex
          ? { ...slide, bullets: [...slide.bullets, ""] }
          : slide
      )
    );
    setApproved(false);
  }

  function removeBullet(slideIndex, bulletIndex) {
    setSlides((previous) =>
      previous.map((slide, i) =>
        i === slideIndex
          ? {
              ...slide,
              bullets: slide.bullets.filter(
                (_, j) => j !== bulletIndex
              ),
            }
          : slide
      )
    );
    setApproved(false);
  }

  return (
    <div className="homepage">
      <nav className="navbar">
        <h2 className="logo">
          Campus<span>Slides.</span>
        </h2>

        {page !== "home" && (
          <button
            className="login-btn"
            onClick={() => setPage("home")}
          >
            Exit
          </button>
        )}

        {page === "home" && (
          <div className="nav-links">
            <button className="login-btn">Log in</button>
            <button className="signup-btn">Sign up</button>
          </div>
        )}
      </nav>

      {page === "home" && (
        <main className="hero">
          <div className="tag">✦ MADE FOR STUDENTS</div>

          <h1>
            Your ideas deserve
            <br />
            <span>better slides.</span>
          </h1>

          <p>
            Create beautiful, professional college presentations
            <br />
            without spending hours designing them.
          </p>

          <button
            className="create-btn"
            onClick={() => setPage("form")}
          >
            Create Presentation <span>→</span>
          </button>

          <div className="bottom-note">
            Less time designing. More time learning.
          </div>
        </main>
      )}

      {page === "form" && (
        <main className="form-page">
          <button className="back-btn" onClick={() => setPage("home")}>
            ← Back to Home
          </button>

          <div className="form-heading">
            <div className="tag">✦ LET'S GET STARTED</div>
            <h1>Create your <span>presentation.</span></h1>
            <p>Tell us a little about your presentation.</p>
          </div>

          <form
            className="presentation-form"
            onSubmit={generateSampleSlides}
          >
            <h3>Student Details</h3>

            <div className="form-grid">
              <div className="form-group">
                <label>Student Name</label>
                <input
                  name="studentName"
                  placeholder="Enter your name"
                  value={formData.studentName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Student ID</label>
                <input
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={formData.studentId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Department</label>
                <input
                  name="department"
                  placeholder="Enter your department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Course Title</label>
                <input
                  name="courseTitle"
                  placeholder="Enter course title"
                  value={formData.courseTitle}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-divider"></div>

            <h3>Presentation Details</h3>

            <div className="form-group full-width">
              <label>Topic Title</label>
              <input
                name="topicTitle"
                placeholder="What is your presentation about?"
                value={formData.topicTitle}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Presentation Date</label>
                <input
                  type="date"
                  name="presentationDate"
                  value={formData.presentationDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Number of Slides</label>
                <select
                  name="slideCount"
                  value={formData.slideCount}
                  onChange={handleChange}
                >
                  {Array.from({ length: 18 }, (_, i) => i + 13).map(
                    (number) => (
                      <option key={number} value={number}>
                        {number} Slides
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <button type="submit" className="create-btn submit-btn">
              Generate Slide Content <span>→</span>
            </button>
          </form>
        </main>
      )}

      {page === "editor" && (
        <main className="editor-page">
          <button className="back-btn" onClick={() => setPage("form")}>
            ← Back to Details
          </button>

          <div className="editor-heading">
            <div className="tag">✦ CONTENT REVIEW</div>
            <h1>Review your <span>slides.</span></h1>
            <p>
              Edit your titles and bullet points before creating your PPT.
            </p>
            <div className="slide-count">
              {slides.length} slides · {formData.topicTitle}
            </div>
          </div>

          <div className="demo-notice">
            This is sample content for testing the editor.
            Real AI-generated content will be connected later.
          </div>

          <div className="slides-list">
            {slides.map((slide, index) => (
              <section className="slide-editor-card" key={index}>
                <div className="slide-card-top">
                  <span className="slide-number">
                    SLIDE {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="slide-type">
                    {slide.type === "title"
                      ? "TITLE SLIDE"
                      : slide.type === "thankyou"
                        ? "CLOSING SLIDE"
                        : "CONTENT SLIDE"}
                  </span>
                </div>

                <label>Slide Title</label>
                <input
                  className="slide-title-input"
                  value={slide.title}
                  onChange={(event) =>
                    updateSlideTitle(index, event.target.value)
                  }
                />

                <label>Bullet Points</label>

                {slide.bullets.map((bullet, bulletIndex) => (
                  <div className="bullet-edit-row" key={bulletIndex}>
                    <span className="bullet-dot">•</span>
                    <textarea
                      value={bullet}
                      rows={2}
                      onChange={(event) =>
                        updateBullet(index, bulletIndex, event.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="remove-bullet"
                      onClick={() => removeBullet(index, bulletIndex)}
                      aria-label="Remove bullet"
                    >
                      ×
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="add-bullet"
                  onClick={() => addBullet(index)}
                >
                  + Add bullet point
                </button>
              </section>
            ))}
          </div>

          <div className="approve-section">
            {approved && (
              <p className="approved-message">
                ✓ Content approved! You're ready for the next step.
              </p>
            )}

            <button
  className="create-btn approve-btn"
  onClick={async () => {
    try {
      setApproved(true);

      const response = await fetch(
        API_BASE_URL + "/api/generate-ppt",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            presentation: formData,
            slides: slides,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "PPT generation failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "CampusSlides-Presentation.pptx";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }}
>
  Approve Content & Download PPT <span>→</span>
</button>
           
          </div>
        </main>
      )}
    </div>
  );
}


export default App;
