from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'ektara-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    role: Literal['borrower', 'agent', 'coach', 'admin'] = 'borrower'
    name: str = ''
    language: str = 'en'
    agent_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BorrowerProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    village_city: str = ''
    pin_code: str = ''
    occupation: str = ''
    monthly_revenue_bracket: str = ''
    peak_seasons: List[str] = []
    smartphone_owner: bool = True
    utility_bills_on_time: bool = False
    photo_id_url: Optional[str] = None
    photo_business_url: Optional[str] = None
    consent_data_use: bool = False
    opt_in_ivr: bool = False
    health_score: int = 50
    contingency_limit: int = 100000
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Agent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    region: str = ''
    assigned_villages: List[str] = []
    approved: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Loan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    borrower_id: str
    loan_type: Literal['starter', 'working_capital', 'contingency']
    principal: float
    status: Literal['pending', 'approved', 'disbursed', 'repaid', 'defaulted'] = 'pending'
    repayment_frequency: str = 'weekly'
    next_due_date: Optional[str] = None
    outstanding_balance: float = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CoachingModule(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    duration_minutes: int
    mandatory: bool
    audio_url: str
    transcript: str
    quiz_questions: List[dict] = []

class ModuleCompletion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    borrower_id: str
    module_id: str
    score: int = 0
    completed_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Repayment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    loan_id: str
    amount: float
    method: Literal['upi', 'cash', 'auto_sweep']
    status: Literal['pending', 'completed', 'failed'] = 'pending'
    transaction_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ContingencyRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    borrower_id: str
    requested_amount: float
    what_happened: str
    use_of_funds: str
    repayment_plan: str
    evidence_urls: List[str] = []
    status: Literal['pending', 'pending_coach', 'approved', 'rejected', 'disbursed'] = 'pending'
    coach_id: Optional[str] = None
    coach_notes: str = ''
    auto_approved: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Alert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    borrower_id: str
    alert_type: str
    severity: Literal['low', 'medium', 'high']
    message: str
    resolved: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ============ REQUEST MODELS ============

class SendOTPRequest(BaseModel):
    phone: str

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str

class RegisterRequest(BaseModel):
    phone: str
    name: str
    language: str = 'en'
    role: Literal['borrower', 'agent'] = 'borrower'
    village_city: str = ''
    pin_code: str = ''
    occupation: str = ''
    monthly_revenue_bracket: str = ''
    smartphone_owner: bool = True

class StarterLoanRequest(BaseModel):
    requested_amount: float
    repayment_frequency: str
    use_case: str

class RepaymentRequest(BaseModel):
    loan_id: str
    amount: float
    method: Literal['upi', 'cash']

class ContingencyRequestCreate(BaseModel):
    requested_amount: float
    what_happened: str
    use_of_funds: str
    repayment_plan: str
    evidence_urls: List[str] = []

class CompleteModuleRequest(BaseModel):
    module_id: str
    score: int

# ============ AUTH HELPERS ============

otp_store = {}

def create_token(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({'id': payload['user_id']}, {'_id': 0})
        if not user:
            raise HTTPException(status_code=401, detail='User not found')
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Token expired')
    except:
        raise HTTPException(status_code=401, detail='Invalid token')

# ============ AUTH ROUTES ============

@api_router.post('/auth/send-otp')
async def send_otp(request: SendOTPRequest):
    otp = str(random.randint(100000, 999999))
    otp_store[request.phone] = otp
    logging.info(f'OTP for {request.phone}: {otp}')
    return {'success': True, 'message': 'OTP sent successfully', 'otp': otp}

@api_router.post('/auth/verify-otp')
async def verify_otp(request: VerifyOTPRequest):
    stored_otp = otp_store.get(request.phone)
    if not stored_otp or stored_otp != request.otp:
        raise HTTPException(status_code=400, detail='Invalid OTP')
    
    user = await db.users.find_one({'phone': request.phone}, {'_id': 0})
    if user:
        token = create_token(user['id'], user['role'])
        return {'success': True, 'token': token, 'user': user, 'new_user': False}
    
    return {'success': True, 'new_user': True, 'phone': request.phone}

@api_router.post('/auth/register')
async def register(request: RegisterRequest):
    existing = await db.users.find_one({'phone': request.phone})
    if existing:
        raise HTTPException(status_code=400, detail='User already exists')
    
    user_dict = User(
        phone=request.phone,
        name=request.name,
        language=request.language,
        role=request.role
    ).model_dump()
    await db.users.insert_one(user_dict)
    
    if request.role == 'borrower':
        profile_dict = BorrowerProfile(
            user_id=user_dict['id'],
            village_city=request.village_city,
            pin_code=request.pin_code,
            occupation=request.occupation,
            monthly_revenue_bracket=request.monthly_revenue_bracket,
            smartphone_owner=request.smartphone_owner
        ).model_dump()
        await db.borrower_profiles.insert_one(profile_dict)
    elif request.role == 'agent':
        agent_dict = Agent(user_id=user_dict['id']).model_dump()
        await db.agents.insert_one(agent_dict)
    
    token = create_token(user_dict['id'], user_dict['role'])
    return {'success': True, 'token': token, 'user': user_dict}

@api_router.get('/auth/me')
async def get_me(current_user: dict = Depends(get_current_user)):
    profile = None
    if current_user['role'] == 'borrower':
        profile = await db.borrower_profiles.find_one({'user_id': current_user['id']}, {'_id': 0})
    return {'user': current_user, 'profile': profile}

# ============ LOAN ROUTES ============

@api_router.post('/loans/starter')
async def apply_starter_loan(request: StarterLoanRequest, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        raise HTTPException(status_code=403, detail='Only borrowers can apply')
    
    profile = await db.borrower_profiles.find_one({'user_id': current_user['id']}, {'_id': 0})
    if not profile:
        raise HTTPException(status_code=400, detail='Profile not found')
    
    completions_count = await db.module_completions.count_documents({'borrower_id': current_user['id']})
    if completions_count < 1:
        raise HTTPException(status_code=400, detail='Complete at least 1 coaching module before applying')
    
    loan_dict = Loan(
        borrower_id=current_user['id'],
        loan_type='starter',
        principal=request.requested_amount,
        status='approved',
        repayment_frequency=request.repayment_frequency,
        outstanding_balance=request.requested_amount,
        next_due_date=(datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
    ).model_dump()
    
    await db.loans.insert_one(loan_dict)
    
    return {'success': True, 'loan': loan_dict, 'message': 'Loan approved and disbursed!'}

@api_router.get('/loans/my-loans')
async def get_my_loans(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        return {'loans': []}
    loans = await db.loans.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    return {'loans': loans}

@api_router.get('/loans/{loan_id}')
async def get_loan(loan_id: str, current_user: dict = Depends(get_current_user)):
    loan = await db.loans.find_one({'id': loan_id}, {'_id': 0})
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    return {'loan': loan}

# ============ COACHING ROUTES ============

@api_router.get('/coaching/modules')
async def get_modules():
    modules = await db.coaching_modules.find({}, {'_id': 0}).to_list(100)
    if len(modules) == 0:
        default_modules = [
            CoachingModule(
                title='Cashflow Basics',
                duration_minutes=10,
                mandatory=True,
                audio_url='/audio/cashflow-basics.mp3',
                transcript='Understanding your daily cash inflows and outflows...',
                quiz_questions=[
                    {'question': 'What is cashflow?', 'options': ['Money in minus money out', 'Total sales', 'Profit'], 'correct': 0},
                    {'question': 'Why track daily sales?', 'options': ['To know your business health', 'For fun', 'Not needed'], 'correct': 0}
                ]
            ).model_dump(),
            CoachingModule(
                title='Emergency Planning',
                duration_minutes=12,
                mandatory=True,
                audio_url='/audio/emergency-planning.mp3',
                transcript='How to prepare for unexpected expenses...',
                quiz_questions=[
                    {'question': 'What is an emergency fund?', 'options': ['Money saved for unexpected needs', 'Daily expenses', 'Profit'], 'correct': 0}
                ]
            ).model_dump(),
            CoachingModule(
                title='Repayment Discipline',
                duration_minutes=8,
                mandatory=False,
                audio_url='/audio/repayment.mp3',
                transcript='Building trust through timely repayments...',
                quiz_questions=[
                    {'question': 'Why repay on time?', 'options': ['Builds credit score', 'Not important', 'Only when convenient'], 'correct': 0}
                ]
            ).model_dump()
        ]
        await db.coaching_modules.insert_many(default_modules)
        modules = default_modules
    return {'modules': modules}

@api_router.post('/coaching/complete')
async def complete_module(request: CompleteModuleRequest, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        raise HTTPException(status_code=403, detail='Only borrowers can complete modules')
    
    existing = await db.module_completions.find_one({
        'borrower_id': current_user['id'],
        'module_id': request.module_id
    })
    
    if existing:
        raise HTTPException(status_code=400, detail='Module already completed')
    
    completion_dict = ModuleCompletion(
        borrower_id=current_user['id'],
        module_id=request.module_id,
        score=request.score
    ).model_dump()
    
    await db.module_completions.insert_one(completion_dict)
    
    return {'success': True, 'completion': completion_dict}

@api_router.get('/coaching/my-progress')
async def get_my_progress(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        return {'completions': []}
    completions = await db.module_completions.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    return {'completions': completions}

# ============ REPAYMENT ROUTES ============

@api_router.post('/repayments/pay')
async def make_repayment(request: RepaymentRequest, current_user: dict = Depends(get_current_user)):
    loan = await db.loans.find_one({'id': request.loan_id})
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    if loan['borrower_id'] != current_user['id'] and current_user['role'] != 'agent':
        raise HTTPException(status_code=403, detail='Unauthorized')
    
    repayment_dict = Repayment(
        loan_id=request.loan_id,
        amount=request.amount,
        method=request.method,
        status='completed',
        transaction_id=f'TXN{random.randint(100000, 999999)}'
    ).model_dump()
    
    await db.repayments.insert_one(repayment_dict)
    
    new_balance = max(0, loan['outstanding_balance'] - request.amount)
    await db.loans.update_one(
        {'id': request.loan_id},
        {'$set': {'outstanding_balance': new_balance}}
    )
    
    return {'success': True, 'repayment': repayment_dict, 'new_balance': new_balance}

@api_router.get('/repayments/history')
async def get_repayment_history(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        return {'repayments': []}
    
    loans = await db.loans.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    loan_ids = [loan['id'] for loan in loans]
    
    repayments = await db.repayments.find({'loan_id': {'$in': loan_ids}}, {'_id': 0}).to_list(100)
    return {'repayments': repayments}

# ============ CONTINGENCY ROUTES ============

@api_router.post('/contingency/request')
async def create_contingency_request(request: ContingencyRequestCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        raise HTTPException(status_code=403, detail='Only borrowers can request contingency')
    
    profile = await db.borrower_profiles.find_one({'user_id': current_user['id']}, {'_id': 0})
    if not profile:
        raise HTTPException(status_code=400, detail='Profile not found')
    
    recent_loans = await db.loans.find({
        'borrower_id': current_user['id'],
        'status': {'$in': ['disbursed', 'repaid']}
    }).sort('created_at', -1).limit(3).to_list(3)
    
    completions_count = await db.module_completions.count_documents({'borrower_id': current_user['id']})
    
    auto_approved = False
    if (request.requested_amount <= profile['contingency_limit'] * 0.25 and
        len(recent_loans) >= 3 and
        completions_count >= 1 and
        len(request.evidence_urls) > 0):
        auto_approved = True
    
    contingency_dict = ContingencyRequest(
        borrower_id=current_user['id'],
        requested_amount=request.requested_amount,
        what_happened=request.what_happened,
        use_of_funds=request.use_of_funds,
        repayment_plan=request.repayment_plan,
        evidence_urls=request.evidence_urls,
        status='approved' if auto_approved else 'pending_coach',
        auto_approved=auto_approved
    ).model_dump()
    
    await db.contingency_requests.insert_one(contingency_dict)
    
    if auto_approved:
        loan_dict = Loan(
            borrower_id=current_user['id'],
            loan_type='contingency',
            principal=request.requested_amount,
            status='disbursed',
            outstanding_balance=request.requested_amount
        ).model_dump()
        await db.loans.insert_one(loan_dict)
        return {'success': True, 'request': contingency_dict, 'auto_approved': True, 'loan': loan_dict}
    
    return {'success': True, 'request': contingency_dict, 'auto_approved': False, 'message': 'Coach will call within 4 hours'}

@api_router.get('/contingency/my-requests')
async def get_my_contingency_requests(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        return {'requests': []}
    requests = await db.contingency_requests.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    return {'requests': requests}

# ============ AGENT ROUTES ============

@api_router.get('/agent/tasks')
async def get_agent_tasks(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'agent':
        raise HTTPException(status_code=403, detail='Agents only')
    
    pending_loans = await db.loans.find({'status': 'pending'}, {'_id': 0}).limit(20).to_list(20)
    pending_contingency = await db.contingency_requests.find({'status': 'pending_coach'}, {'_id': 0}).limit(20).to_list(20)
    
    return {'pending_loans': pending_loans, 'pending_contingency': pending_contingency}

@api_router.post('/agent/verify/{loan_id}')
async def verify_loan(loan_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'agent':
        raise HTTPException(status_code=403, detail='Agents only')
    
    await db.loans.update_one({'id': loan_id}, {'$set': {'status': 'approved'}})
    return {'success': True, 'message': 'Loan verified and approved'}

# ============ ADMIN ROUTES ============

@api_router.get('/admin/dashboard')
async def get_admin_dashboard(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail='Admins only')
    
    total_borrowers = await db.users.count_documents({'role': 'borrower'})
    total_loans = await db.loans.count_documents({})
    total_disbursed = await db.loans.count_documents({'status': {'$in': ['disbursed', 'repaid']}})
    active_loans = await db.loans.count_documents({'status': 'disbursed'})
    
    recent_loans = await db.loans.find({}, {'_id': 0}).sort('created_at', -1).limit(10).to_list(10)
    alerts = await db.alerts.find({'resolved': False}, {'_id': 0}).limit(20).to_list(20)
    
    return {
        'kpis': {
            'total_borrowers': total_borrowers,
            'total_loans': total_loans,
            'total_disbursed': total_disbursed,
            'active_loans': active_loans
        },
        'recent_loans': recent_loans,
        'alerts': alerts
    }

# ============ DASHBOARD ROUTE ============

@api_router.get('/dashboard')
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'borrower':
        raise HTTPException(status_code=403, detail='Borrowers only')
    
    profile = await db.borrower_profiles.find_one({'user_id': current_user['id']}, {'_id': 0})
    loans = await db.loans.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    active_loans = [l for l in loans if l['status'] in ['approved', 'disbursed']]
    
    total_outstanding = sum(l.get('outstanding_balance', 0) for l in active_loans)
    next_due_loan = next((l for l in active_loans if l.get('next_due_date')), None)
    
    completions = await db.module_completions.find({'borrower_id': current_user['id']}, {'_id': 0}).to_list(100)
    alerts = await db.alerts.find({'borrower_id': current_user['id'], 'resolved': False}, {'_id': 0}).to_list(10)
    
    ai_suggestions = [
        {'action': 'Complete Module 2 (Emergency Planning)', 'confidence': 85, 'impact': 'Unlock higher credit limit'},
        {'action': 'Link UPI for auto-sweep', 'confidence': 90, 'impact': 'Never miss a payment'},
        {'action': 'Apply for ₹10k tranche loan', 'confidence': 75, 'impact': 'Grow your business'}
    ]
    
    return {
        'health_score': profile.get('health_score', 50) if profile else 50,
        'contingency_limit': profile.get('contingency_limit', 100000) if profile else 100000,
        'total_outstanding': total_outstanding,
        'next_due_date': next_due_loan.get('next_due_date') if next_due_loan else None,
        'active_loans': active_loans,
        'coaching_completions': len(completions),
        'alerts': alerts,
        'ai_suggestions': ai_suggestions,
        'recent_activity': []
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=['*'],
    allow_headers=['*'],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event('shutdown')
async def shutdown_db_client():
    client.close()
