from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
import logging

# Logging yapılandırması
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI uygulaması
app = FastAPI(
    title="Ethereum Fraud Detection API",
    description="ML-based fraud detection for Ethereum addresses",
    version="1.0.0"
)

# CORS ayarları (Spring Boot'tan istek alabilmek için)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Üretimde spesifik domain kullanın
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request Model - Spring Boot'taki FraudCheckRequest ile aynı
class FraudCheckRequest(BaseModel):
    address: str
    sentTnx: Optional[int] = Field(default=0, alias="sentTnx")
    receivedTnx: Optional[int] = Field(default=0, alias="receivedTnx")
    totalTransactions: Optional[int] = Field(default=0, alias="totalTransactions")
    avgValSent: Optional[float] = Field(default=0.0, alias="avgValSent")
    avgValReceived: Optional[float] = Field(default=0.0, alias="avgValReceived")
    totalEtherSent: Optional[float] = Field(default=0.0, alias="totalEtherSent")
    totalEtherReceived: Optional[float] = Field(default=0.0, alias="totalEtherReceived")
    totalEtherBalance: Optional[float] = Field(default=0.0, alias="totalEtherBalance")
    uniqueSentToAddresses: Optional[int] = Field(default=0, alias="uniqueSentToAddresses")
    uniqueReceivedFromAddresses: Optional[int] = Field(default=0, alias="uniqueReceivedFromAddresses")
    timeDiffFirstLastMins: Optional[float] = Field(default=0.0, alias="timeDiffFirstLastMins")
    avgMinBetweenSentTnx: Optional[float] = Field(default=0.0, alias="avgMinBetweenSentTnx")
    avgMinBetweenReceivedTnx: Optional[float] = Field(default=0.0, alias="avgMinBetweenReceivedTnx")
    numberOfCreatedContracts: Optional[int] = Field(default=0, alias="numberOfCreatedContracts")
    totalEtherSentContracts: Optional[float] = Field(default=0.0, alias="totalEtherSentContracts")
    totalErc20Tnxs: Optional[int] = Field(default=0, alias="totalErc20Tnxs")

    class Config:
        populate_by_name = True


# Response Model - Spring Boot'taki FraudCheckResponse ile aynı
class FraudCheckResponse(BaseModel):
    address: Optional[str] = None
    fraud: bool
    fraudProbability: float = Field(alias="fraudProbability")
    normalProbability: float = Field(alias="normalProbability")
    message: Optional[str] = None

    class Config:
        populate_by_name = True


# Global model değişkeni
ml_model = None
ml_scaler = None
ml_feature_cols = None


def load_model(model_path: str = "ethereum_fraud_model.pkl"):
    """Model ve scaler'ı yükle"""
    global ml_model, ml_scaler, ml_feature_cols
    
    try:
        model_file = Path(model_path)
        if not model_file.exists():
            raise FileNotFoundError(f"Model file not found: {model_path}")
        
        with open(model_path, 'rb') as f:
            model_data = pickle.load(f)
        
        ml_model = model_data['model']
        ml_scaler = model_data['scaler']
        ml_feature_cols = model_data['feature_cols']
        
        logger.info(f"✓ Model loaded successfully from {model_path}")
        logger.info(f"✓ Feature count: {len(ml_feature_cols)}")
        logger.info(f"✓ Features: {ml_feature_cols[:10]}...")  # İlk 10 özelliği göster
        
    except Exception as e:
        logger.error(f"Model loading failed: {e}")
        raise


def map_request_to_features(request: FraudCheckRequest) -> dict:
    """
    Spring Boot'tan gelen request'i model özelliklerine map'le
    Dataset'teki sütun isimleriyle eşleştir
    """
    # Dataset'teki sütun isimleriyle mapping
    feature_mapping = {
        'Sent tnx': request.sentTnx,
        'Received Tnx': request.receivedTnx,
        'total Ether sent': request.totalEtherSent,
        'total ether received': request.totalEtherReceived,
        'total ether balance': request.totalEtherBalance,
        'Unique Sent To Addresses': request.uniqueSentToAddresses,
        'Unique Received From Addresses': request.uniqueReceivedFromAddresses,
        'Avg val sent': request.avgValSent,
        'Avg val received': request.avgValReceived,
        'Time Diff between first and last (Mins)': request.timeDiffFirstLastMins,
        'Avg min between sent tnx': request.avgMinBetweenSentTnx,
        'Avg min between received tnx': request.avgMinBetweenReceivedTnx,
        'Number of Created Contracts': request.numberOfCreatedContracts,
        'total ether sent contracts': request.totalEtherSentContracts,
        'total ERC20 tnxs': request.totalErc20Tnxs,
    }
    
    return feature_mapping


@app.on_event("startup")
async def startup_event():
    """Uygulama başlarken model yükle"""
    logger.info("Loading ML model...")
    load_model("ethereum_fraud_model.pkl")
    logger.info("API ready!")


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "Ethereum Fraud Detection API",
        "model_loaded": ml_model is not None
    }


@app.get("/health")
async def health_check():
    """Detaylı health check"""
    return {
        "status": "healthy",
        "model_loaded": ml_model is not None,
        "feature_count": len(ml_feature_cols) if ml_feature_cols else 0
    }


@app.post("/predict", response_model=FraudCheckResponse)
async def predict_fraud(request: FraudCheckRequest):
    """
    Fraud detection endpoint
    Spring Boot'tan gelen request'i işle ve fraud tahmini yap
    """
    try:
        if ml_model is None or ml_scaler is None:
            raise HTTPException(
                status_code=503, 
                detail="ML model not loaded. Please restart the service."
            )
        
        logger.info(f"Prediction request for address: {request.address}")
        
        # Request'i feature dictionary'e çevir
        features_dict = map_request_to_features(request)
        
        # Feature vector oluştur (DataFrame olarak)
        feature_data = {}
        for col in ml_feature_cols:
            feature_data[col] = [features_dict.get(col, 0)]
        
        feature_df = pd.DataFrame(feature_data)
        
        # Normalize et
        feature_vector_scaled = ml_scaler.transform(feature_df)
        
        # Tahmin yap
        prediction = ml_model.predict(feature_vector_scaled)[0]
        probability = ml_model.predict_proba(feature_vector_scaled)[0]
        
        fraud_prob = float(probability[1])
        normal_prob = float(probability[0])
        is_fraud = bool(prediction)
        
        logger.info(
            f"Prediction for {request.address}: "
            f"fraud={is_fraud}, probability={fraud_prob:.4f}"
        )
        
        # Response oluştur
        response = FraudCheckResponse(
            address=request.address,
            fraud=is_fraud,
            fraudProbability=fraud_prob,
            normalProbability=normal_prob,
            message="Prediction successful" if is_fraud else "Address appears normal"
        )
        
        return response
        
    except Exception as e:
        logger.error(f"Prediction error for {request.address}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@app.post("/batch-predict")
async def batch_predict(requests: List[FraudCheckRequest]):
    """
    Birden fazla adres için toplu tahmin
    """
    try:
        if ml_model is None or ml_scaler is None:
            raise HTTPException(
                status_code=503,
                detail="ML model not loaded"
            )
        
        results = []
        for req in requests:
            # Her bir request için predict çağır
            result = await predict_fraud(req)
            results.append(result)
        
        return {
            "count": len(results),
            "results": results
        }
        
    except Exception as e:
        logger.error(f"Batch prediction error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Batch prediction failed: {str(e)}"
        )


# Geliştirme için çalıştırma
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",  # Bu dosyanın adı main.py ise
        host="0.0.0.0",
        port=7900,
        reload=True  # Development için auto-reload
    )