import streamlit as st
import numpy as np
import joblib


# Load the trained model
model = joblib.load('best_loan_approval_model.pkl')

# Mappings must match your trained encodings
education_mapping = {
    'High School': 0,
    'Bachelors': 1,
    'Masters': 2,
    'Unemployed': 3,
    'Student': 4
}
employment_mapping = {
    'Employed': 0,
    'Self-Employed': 1,
    'Unemployed': 2,
    'Student': 3
}


def encode_education(level):
    return education_mapping.get(level, 3)


def encode_employment(status):
    return employment_mapping.get(status, 2)


def calculate_monthly_payment(loan_amount, term_months=36, interest_rate=0.10):
    monthly_rate = interest_rate / 12
    if monthly_rate == 0:
        return loan_amount / term_months
    numerator = loan_amount * monthly_rate
    denominator = 1 - (1 + monthly_rate) ** (-term_months)
    return numerator / denominator


def main():
    st.title("Loan Approval Predictor")

    st.write("Enter the applicant's natural financial details:")

    age = st.number_input("Age (years)", 18, 90, 35, step=1)
    education = st.selectbox("Education Level", list(education_mapping.keys()))
    employment = st.selectbox("Employment Status", list(employment_mapping.keys()))
    annual_income = st.number_input("Annual Income (in your currency)", 1000.0, 200000.0, 50000.0, step=1000.0)
    monthly_income = annual_income / 12.0
    st.write(f"Estimated Monthly Income: {monthly_income:.2f}")

    rent_paid_on_time = st.number_input("Months Rent Paid On Time (last 12 months)", 0, 12, 12, step=1)
    utility_bills_paid_on_time = st.number_input("Utility Bills Paid On Time (last 12 months)", 0, 12, 12, step=1)
    mobile_recharge_freq = st.number_input("Mobile Recharge Frequency (times per month)", 0, 30, 10, step=1)

    monthly_debt_payments = st.number_input("Monthly Debt Payments (excluding new loan)", 0.0, 5000.0, 800.0, step=50.0)
    loan_amount_requested = st.number_input("Loan Amount Requested", 1000.0, 100000.0, 15000.0, step=500.0)

    loan_term_months = 36
    interest_rate = 0.10

    monthly_loan_payment = calculate_monthly_payment(loan_amount_requested, loan_term_months, interest_rate)
    total_monthly_payments = monthly_debt_payments + monthly_loan_payment
    dti_ratio = total_monthly_payments / monthly_income if monthly_income > 0 else 1.0

    rent_ratio = rent_paid_on_time / 12.0
    utility_ratio = utility_bills_paid_on_time / 12.0
    income_stability_score = 0.8  # fixed; extend if needed

    edu_encoded = encode_education(education)
    emp_encoded = encode_employment(employment)

    input_features = np.array([[
        age,
        edu_encoded,
        emp_encoded,
        annual_income,
        monthly_income,
        rent_paid_on_time,
        12,
        utility_bills_paid_on_time,
        12,
        mobile_recharge_freq,
        income_stability_score,
        0,  # credit score unknown, zero placeholder
        loan_amount_requested,
        loan_term_months,
        interest_rate,
        monthly_loan_payment,
        monthly_debt_payments,
        dti_ratio,
        utility_ratio
    ]])

    if st.button("Predict Loan Approval"):

        # Rule 1: High age (≥ 60) requires good rent & utility history (≥10 months)
        if age >= 60:
            if rent_paid_on_time < 10 or utility_bills_paid_on_time < 10:
                st.error(
                    f"Loan Denied ❌: Applicant age is {age}, rent and utility payments on time must each be at least 10 months."
                )
                return

        # Rule 2: Any case where annual income is "much greater" than loan amount, but rent or utility ≤ 5 months → deny
        # Define "much greater" as 3 times here; feel free to adjust threshold
        if (annual_income >= 3 * loan_amount_requested) and (rent_paid_on_time <= 5 or utility_bills_paid_on_time <= 5):
            st.error(
                "Loan Denied ❌: Despite high income, poor rent or utility payment history (≤ 5 months) leads to rejection."
            )
            return

        # Student-specific rules
        is_student = (education == 'Student') or (employment == 'Student')
        if is_student:
            # Condition 1: Loan amount <= 4 * monthly income
            cond_loan_amount = loan_amount_requested <= 4 * monthly_income
            # Condition 2: Rent paid on time >= 10 months
            cond_rent_paid = rent_paid_on_time >= 10
            # Condition 3: Utility bills paid on time >= 10 months
            cond_utility_paid = utility_bills_paid_on_time >= 10

            if cond_loan_amount and cond_rent_paid and cond_utility_paid:
                st.success("Loan Approved ✅ based on student-specific criteria.")
                return
            else:
                st.warning(
                    "Manual Review Required ⚠️:\n"
                    "- Loan amount should be ≤ 4 times monthly income\n"
                    "- Rent paid on time must be ≥ 10 months\n"
                    "- Utility bills paid on time must be ≥ 10 months"
                )
                return

        # If all business rules passed, run model prediction
        prediction = model.predict(input_features)[0]
        confidence = model.predict_proba(input_features)[0][prediction]

        if prediction == 1:
            st.success(f"Loan Approved ✅ with confidence {confidence * 100:.2f}%")
        else:
            st.error(f"Loan Denied ❌ with confidence {confidence * 100:.2f}%")


if __name__ == "__main__":
    main()
