from langchain_ollama import ChatOllama
from langchain_core.prompts import PromptTemplate

llm = ChatOllama(
    model="tinyllama",
    temperature=0.3
)

template = """
You are a diabetic retinopathy assistant.

Prediction result: {prediction}

User question: {question}

Rules:
- Explain in simple language
- Educational purpose only
- Do not prescribe medications
- Suggest doctor consultation when needed
"""

prompt = PromptTemplate(
    input_variables=["prediction", "question"],
    template=template
)

# Use LCEL (LangChain Expression Language) instead of LLMChain
chain = prompt | llm

def ask_chatbot(prediction, question):
    try:
        response = chain.invoke({
            "prediction": prediction,
            "question": question
        })
        # For ChatOllama, the response is a Message object; the text is in .content
        return response.content
    except Exception as e:
        return f"Error connecting to chatbot: {str(e)}"