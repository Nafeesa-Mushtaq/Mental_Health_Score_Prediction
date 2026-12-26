# 🧠 Mental Health Score Prediction

An end-to-end Machine Learning web application that predicts a student's mental health score using social media usage patterns, academic habits, lifestyle factors, and self-reported stress levels.

The project combines a trained machine learning model, a FastAPI backend, and an interactive web interface to provide real-time predictions.

<p align="center">
  <a href="https://nafeesa-mushtaq-mentalhealthscorepr.vercel.app/">
    <strong>🌐 Live Application</strong>
  </a>
  &nbsp; | &nbsp;
  <a href="https://nafeesa-mushtaq-mentalhealthscorepr.vercel.app/docs">
    <strong>📘 API Documentation</strong>
  </a>
</p>

---

## 📌 Project Overview

Mental well-being can be influenced by several aspects of everyday life, including social media usage, sleep patterns, academic workload, physical activity, and stress.

**Mansik Santulan** explores how these factors relate to students' mental health scores through machine learning.

Users enter information about their daily habits and lifestyle through a web-based form. The application sends the information to a FastAPI backend, which processes the input using a previously trained machine learning pipeline and returns a predicted mental health score.

### 🎯 Project Objectives

- Explore the relationship between social media habits and student mental well-being.
- Perform data analysis and machine learning model development.
- Process numerical and categorical input features.
- Build a reusable trained machine learning pipeline.
- Develop a web application for interactive predictions.
- Deploy the application with an accessible frontend and backend API.

---

## ✨ Key Features

- **Machine Learning Prediction:** Generates a predicted mental health score from user-provided information.
- **Interactive Web Interface:** Provides a user-friendly interface built with HTML, CSS, and JavaScript.
- **FastAPI Backend:** Handles prediction requests through a REST API.
- **Input Validation:** Uses Pydantic to validate incoming user data.
- **Pre-trained Model:** Loads the serialized machine learning pipeline using Joblib.
- **Real-Time Communication:** Uses JavaScript Fetch API to communicate with the backend.
- **Cloud Deployment:** Hosted on Vercel.

---

## 🛠️ Technologies Used

| Component | Technologies |
|---|---|
| Programming Language | Python |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas |
| Model Serialization | Joblib |
| Backend Framework | FastAPI |
| Data Validation | Pydantic |
| API Server | Uvicorn |
| Frontend | HTML5, CSS3, JavaScript |
| Development & Analysis | Jupyter Notebook |
| Deployment | Vercel |

---

## 📊 Dataset

The project uses the dataset:

`Student Social Media And Mental Health Impact.csv`

The dataset contains information related to student demographics, social media habits, academic activities, lifestyle patterns, and stress levels.

### Input Features

The prediction system accepts the following 12 input features:

| Feature | Description |
|---|---|
| Age | Student's age |
| Gender | Gender category |
| Country | Country of residence |
| Academic Level | High School, Undergraduate, or Graduate |
| Most Used Platform | Social media platform used most frequently |
| Purpose of Use | Main purpose of social media usage |
| Average Daily Usage Hours | Average time spent on social media daily |
| Daily Unlocks | Number of daily phone unlocks |
| Study Hours | Daily study duration |
| Physical Activity Hours | Daily physical activity duration |
| Sleep Hours Per Night | Average nightly sleep duration |
| Stress Level | Self-reported stress category |

The backend also derives a grouped country feature for model input.

---

## ⚙️ Machine Learning Workflow

The project follows an end-to-end machine learning workflow:

1. **Data Collection:** Load the student social media and mental health dataset.
2. **Exploratory Data Analysis:** Explore the dataset and understand relationships between the available features.
3. **Data Preprocessing:** Prepare numerical and categorical features for model training.
4. **Model Training:** Develop and train the machine learning model using the prepared dataset.
5. **Model Serialization:** Save the trained model pipeline as `Mental_Health_Model.pkl` using Joblib.
6. **Backend Integration:** Load the trained model into the FastAPI application.
7. **Prediction:** Process user input and generate a predicted mental health score.
8. **Deployment:** Make the application accessible through a web interface.

The complete analysis and model development work is available in `ML_Project.ipynb`.

---

## 🏗️ System Architecture

The application consists of three main components:

**1. Frontend**

The frontend is responsible for collecting user information and displaying prediction results.

Technologies:
- HTML
- CSS
- JavaScript

**2. Backend**

The FastAPI backend receives user data, validates the input, prepares the model input, and generates predictions.

Technologies:
- Python
- FastAPI
- Pydantic
- Pandas
- Joblib

**3. Machine Learning Model**

The trained machine learning pipeline processes the input features and predicts a numerical mental health score.

### Prediction Flow

```text
          USER
            |
            v
    Web Application
    (HTML / CSS / JS)
            |
            v
       JavaScript
       Fetch API
            |
            v
     FastAPI Backend
        /predict
            |
            v
      Input Validation
        (Pydantic)
            |
            v
    Data Preparation
        (Pandas)
            |
            v
   Trained ML Pipeline
  (Mental_Health_Model.pkl)
            |
            v
    Predicted Score
            |
            v
    Displayed on UI
```

---

## 📁 Project Structure

```text
Mental_Health_Score_Prediction/
│
├── ML_Project.ipynb
│   └── Data analysis and model development
│
├── Student Social Media And Mental Health Impact.csv
│   └── Dataset used for the project
│
├── Mental_Health_Model.pkl
│   └── Serialized trained machine learning pipeline
│
├── main.py
│   └── FastAPI backend and prediction endpoint
│
├── index.html
│   └── Main frontend interface
│
├── style.css
│   └── Frontend styling
│
├── script.js
│   └── Frontend functionality and API communication
│
├── requirements.txt
│   └── Python dependencies
│
├── vercel.json
│   └── Vercel deployment and routing configuration
│
└── README.md
    └── Project documentation
```

---

## 🚀 Getting Started

Follow these instructions to run the backend locally.

### Prerequisites

- Python 3.10 or a compatible Python version
- Git
- pip

### 1. Clone the Repository

```bash
git clone https://github.com/Nafeesa-Mushtaq/Mental_Health_Score_Prediction.git
```

### 2. Navigate to the Project Directory

```bash
cd Mental_Health_Score_Prediction
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows**
```bash
venv\Scripts\activate
```

**Linux / macOS**
```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

**Important:** The Scikit-learn version used to load the serialized model should match the version used when the model was trained. Incompatible versions can cause model-loading errors.

### 5. Start the FastAPI Backend

```bash
python -m uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 6. Access API Documentation

Open:

```text
http://127.0.0.1:8000/docs
```

FastAPI provides interactive API documentation through Swagger UI.

To run the frontend locally, serve `index.html`, `style.css`, and `script.js` using a local static web server. Configure `API_BASE` in `script.js` to point to `http://127.0.0.1:8000` when the frontend is served from a different local origin.

---

## 🔌 API Documentation

The backend is built using FastAPI.

### Prediction Endpoint

| Property | Value |
|---|---|
| Endpoint | `/predict` |
| Method | `POST` |
| Request Format | JSON |
| Response Format | JSON |

### Example Request

```json
{
  "age": 21,
  "gender": "Female",
  "country": "Pakistan",
  "academic_level": "Undergraduate",
  "most_used_platform": "Instagram",
  "purpose_of_use": "Entertainment",
  "avg_daily_usage_hours": 5.5,
  "daily_unlocks": 80,
  "study_hours": 4,
  "physical_activity_hours": 1,
  "sleep_hours_per_night": 7,
  "stress_level": "Medium"
}
```

### Example Response

```json
{
  "predicted_mental_health_score": 6.78
}
```

*The response above illustrates the expected response format; the actual prediction depends on the submitted input and trained model.*

### Available API Routes

| Route | Purpose |
|---|---|
| `/` | Backend welcome endpoint |
| `/predict` | Generate a mental health score prediction |
| `/docs` | Interactive Swagger documentation |
| `/openapi.json` | OpenAPI specification |

---

## ☁️ Deployment

The project is deployed using **Vercel**.

### Live Links

- **Application:** https://nafeesa-mushtaq-mentalhealthscorepr.vercel.app/
- **API Documentation:** https://nafeesa-mushtaq-mentalhealthscorepr.vercel.app/docs

The deployment integrates the frontend and backend within the same Vercel project.

The frontend communicates with the backend using the JavaScript Fetch API, while the backend loads the serialized machine learning model to generate predictions.

---

## ⚠️ Limitations and Responsible Use

This project is developed for educational, research, and demonstration purposes.

- The predicted score is an estimate based on patterns learned from the available dataset.
- The output should not be interpreted as a clinical mental health assessment.
- The application does not diagnose mental health conditions.
- Predictions may be affected by dataset limitations, bias, and differences between individuals.
- The results should not replace professional mental health advice, diagnosis, or treatment.

If someone is experiencing mental health difficulties, they should seek guidance from a qualified mental health professional.

---

## 🔮 Future Improvements

Potential future enhancements include:

- More extensive model evaluation and hyperparameter optimization.
- Additional datasets to improve model generalization.
- Improved prediction explainability.
- Enhanced frontend accessibility and responsiveness.
- More comprehensive API testing.
- Improved input validation and error handling.

---

## 👩‍💻 Author

**Nafeesa Mushtaq**

GitHub: [@Nafeesa-Mushtaq](https://github.com/Nafeesa-Mushtaq)

Project Repository: [Mental Health Score Prediction](https://github.com/Nafeesa-Mushtaq/Mental_Health_Score_Prediction)

---

## ⭐ Acknowledgment

This project brings together concepts from machine learning, data analysis, backend development, and frontend web development to explore the relationship between student lifestyle patterns and mental well-being.

If you find this project interesting, consider giving the repository a ⭐ on GitHub.

---

**Mansik Santulan – Exploring Student Well-being Through Machine Learning.**
