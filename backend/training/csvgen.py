import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

num_samples = 5000  # Number of applicants

def generate_applicant_profiles(n):
    # Age distribution (18-65)
    age = np.random.normal(38, 12, n).clip(18, 65).astype(int)
    
    # Employment status correlated with education (simplified)
    education_levels = ['High School', 'Bachelors', 'Masters', 'Unemployed']
    edu_probs = [0.35, 0.45, 0.15, 0.05]  # include 'Unemployed' as education level placeholder to simulate unemployment
    
    education = np.random.choice(education_levels, n, p=edu_probs)
    
    # Map education to employment probability
    employment_status = []
    for e in education:
        if e == 'Unemployed':
            employment_status.append('Unemployed')
        else:
            emp_prob = np.random.rand()
            if emp_prob < 0.75:
                employment_status.append('Employed')
            else:
                employment_status.append('Self-Employed')
    employment_status = np.array(employment_status)

    # Income base depends on education and employment
    base_income_mean = {'High School': 35000, 'Bachelors': 60000, 'Masters': 80000, 'Unemployed': 15000}
    income = np.array([np.random.normal(base_income_mean[e], base_income_mean[e]*0.3) if emp != 'Unemployed' else np.random.normal(15000, 5000)
                       for e, emp in zip(education, employment_status)])
    income = np.clip(income, 10000, 200000).astype(int)
    
    # Monthly income
    monthly_income = income / 12
    
    # Rent payment history - months paid on time (out of last 12 months)
    rent_paid_on_time = np.random.binomial(12, 0.85, n)
    total_rent_months = 12  # fixed
    
    # Utility bills payment history (on-time out of total)
    utility_bills_paid_on_time = np.random.binomial(12, 0.9, n)
    total_utility_bills = 12  # fixed
    
    # Mobile recharge frequency (times/month)
    mobile_recharge_freq = np.random.poisson(15, n).clip(0, 30)
    
    # Income stability score (0 - 1), normally distributed around 0.8
    income_stability_score = np.clip(np.random.normal(0.8, 0.15, n), 0, 1)
    
    # Credit score correlated with income, rent payments, and employment status (300–850)
    credit_score_base = 300 + (income / income.max()) * 300 + (rent_paid_on_time / 12) * 100
    credit_score = (credit_score_base + (employment_status == 'Employed') * 50
                    + np.random.normal(0, 30, n)).clip(300, 850).astype(int)
    
    # Loan amount requested (some % of annual income, skewed)
    loan_amount = (income * np.random.uniform(0.1, 0.7, n)).astype(int)
    loan_amount = np.clip(loan_amount, 1000, 100000)
    
    # Loan term in months
    loan_term_months = np.random.choice([12, 24, 36, 48, 60], n, p=[0.1, 0.15, 0.4, 0.25, 0.1])
    
    # Interest rate influenced by credit score, loan amount
    base_interest = 0.03 + (850 - credit_score) / 3000 + loan_amount / 1000000
    interest_rate = base_interest * np.clip(np.random.normal(1, 0.1, n), 0.85, 1.15)
    
    # Monthly loan repayment calculation (amortization formula)
    monthly_interest_rate = interest_rate / 12
    monthly_payment = (loan_amount * monthly_interest_rate) / (1 - (1 + monthly_interest_rate) ** (-loan_term_months))
    monthly_payment = np.nan_to_num(monthly_payment, nan=loan_amount / loan_term_months)
    
    # Total debt to income ratio (include hypothetical fixed monthly debts)
    monthly_debt_payments = np.random.normal(1000, 500, n).clip(100, 5000)
    total_dti_ratio = (monthly_debt_payments + monthly_payment) / monthly_income
    
    # Utility Bills Payment History (0-1)
    utility_bills_payment_ratio = utility_bills_paid_on_time / total_utility_bills
    
    # Date of application over last 3 years
    start_date = datetime.today() - timedelta(days=365*3)
    application_dates = [start_date + timedelta(days=int(x)) for x in np.random.uniform(0, 365*3, n)]
    
    # Construct dataframe
    df = pd.DataFrame({
        'ApplicationDate': application_dates,
        'Age': age,
        'EducationLevel': education,
        'EmploymentStatus': employment_status,
        'AnnualIncome': income,
        'MonthlyIncome': monthly_income,
        'RentPaidOnTimeLast12m': rent_paid_on_time,
        'TotalRentMonths': total_rent_months,
        'UtilityBillsPaidOnTimeLast12m': utility_bills_paid_on_time,
        'TotalUtilityBills': total_utility_bills,
        'MobileRechargeFrequency': mobile_recharge_freq,
        'IncomeStabilityScore': income_stability_score,
        'CreditScore': credit_score,
        'LoanAmountRequested': loan_amount,
        'LoanTermMonths': loan_term_months,
        'InterestRate': interest_rate,
        'MonthlyLoanPayment': monthly_payment,
        'MonthlyDebtPayments': monthly_debt_payments,
        'TotalDebtToIncomeRatio': total_dti_ratio,
        'UtilityBillsPaymentRatio': utility_bills_payment_ratio,
    })
    
    return df

def loan_approval_logic(row):
    # Initialize score
    score = 0
    
    # Credit score factor (scaled 0 to 1)
    credit_score_norm = (row['CreditScore'] - 300) / (850 - 300)
    score += credit_score_norm * 0.3
    
    # Income stability
    score += row['IncomeStabilityScore'] * 0.15
    
    # Rent payment ratio
    rent_ratio = row['RentPaidOnTimeLast12m'] / row['TotalRentMonths']
    score += rent_ratio * 0.15
    
    # Utility payment ratio
    score += row['UtilityBillsPaymentRatio'] * 0.1
    
    # Employment status
    employment_score = 0.15 if row['EmploymentStatus'] == 'Employed' else 0.1 if row['EmploymentStatus'] == 'Self-Employed' else 0
    score += employment_score
    
    # Mobile recharge normalized
    mobile_recharge_norm = min(row['MobileRechargeFrequency'] / 30, 1)
    score += mobile_recharge_norm * 0.05
    
    # Debt to income ratio penalty
    dti = row['TotalDebtToIncomeRatio']
    if dti < 0.3:
        score += 0.15
    elif dti < 0.4:
        score += 0.05
    else:
        score -= 0.1
    
    # Loan amount requested relative to income penalty
    loan_ratio = row['LoanAmountRequested'] / row['AnnualIncome']
    if loan_ratio < 0.3:
        score += 0.1
    elif loan_ratio < 0.5:
        score += 0.05
    else:
        score -= 0.1
    
    # Interest rate penalty (higher is worse)
    if row['InterestRate'] < 0.07:
        score += 0.05
    elif row['InterestRate'] > 0.1:
        score -= 0.05
    
    # Apply threshold
    return 1 if score >= 0.55 else 0

# Generate data
df = generate_applicant_profiles(num_samples)

# Compute loan approval label with logic
df['LoanApproved'] = df.apply(loan_approval_logic, axis=1)

# Print summary stats
print(f"Loan Approval Rate: {df['LoanApproved'].mean():.2%}")
print(f"Average Credit Score: {df['CreditScore'].mean():.0f}")
print(f"Average Annual Income: ${df['AnnualIncome'].mean():,.0f}")
print(f"Average Loan Amount: ${df['LoanAmountRequested'].mean():,.0f}")
print(f"Average Debt to Income Ratio: {df['TotalDebtToIncomeRatio'].mean():.2f}")
print(f"Average Interest Rate: {df['InterestRate'].mean():.2%}")

# Save to CSV for your model training and exploration
df.to_csv('alternative_credit_synthetic_dataset.csv', index=False)
print("Dataset saved to 'alternative_credit_synthetic_dataset.csv'")

