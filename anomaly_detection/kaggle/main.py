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
    allow_origins=["*"],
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
    # Yeni eklenen alanlar
    minValSent: Optional[float] = Field(default=0.0, alias="minValSent")
    maxValSent: Optional[float] = Field(default=0.0, alias="maxValSent")
    minValueReceived: Optional[float] = Field(default=0.0, alias="minValueReceived")
    maxValueReceived: Optional[float] = Field(default=0.0, alias="maxValueReceived")
    minValueSentToContract: Optional[float] = Field(default=0.0, alias="minValueSentToContract")
    maxValSentToContract: Optional[float] = Field(default=0.0, alias="maxValSentToContract")
    avgValueSentToContract: Optional[float] = Field(default=0.0, alias="avgValueSentToContract")
    erc20TotalEtherReceived: Optional[float] = Field(default=0.0, alias="erc20TotalEtherReceived")
    erc20TotalEtherSent: Optional[float] = Field(default=0.0, alias="erc20TotalEtherSent")

    class Config:
        populate_by_name = True


# Feature Importance için model
class FeatureContribution(BaseModel):
    feature: str
    importance: float
    value: float
    contribution: str  # "high_risk", "low_risk", "neutral"


# Response Model - Feature importance eklendi
class FraudCheckResponse(BaseModel):
    address: Optional[str] = None
    fraud: bool
    fraudProbability: float = Field(alias="fraudProbability")
    normalProbability: float = Field(alias="normalProbability")
    message: Optional[str] = None
    # Yeni: Model'in karar vermesinde etkili olan feature'lar
    topFeatures: Optional[List[FeatureContribution]] = Field(default=None, alias="topFeatures")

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
        logger.info(f"✓ Features: {ml_feature_cols[:10]}...")
        
    except Exception as e:
        logger.error(f"Model loading failed: {e}")
        raise


def map_request_to_features(request: FraudCheckRequest) -> dict:
    """
    Spring Boot'tan gelen request'i model özelliklerine map'le
    Dataset'teki sütun isimleriyle eşleştir
    """
    feature_mapping = {
        # Transaction counts
        'Sent tnx': request.sentTnx,
        'Received Tnx': request.receivedTnx,
        'total transactions (including tnx to create contract': request.totalTransactions,
        # Timing
        'Avg min between sent tnx': request.avgMinBetweenSentTnx,
        'Avg min between received tnx': request.avgMinBetweenReceivedTnx,
        'Time Diff between first and last (Mins)': request.timeDiffFirstLastMins,
        # Network
        'Unique Sent To Addresses': request.uniqueSentToAddresses,
        'Unique Received From Addresses': request.uniqueReceivedFromAddresses,
        'Number of Created Contracts': request.numberOfCreatedContracts,
        # Sent values
        'min val sent': request.minValSent,
        'max val sent': request.maxValSent,
        'avg val sent': request.avgValSent,
        'total Ether sent': request.totalEtherSent,
        # Received values
        'min value received': request.minValueReceived,
        'max value received ': request.maxValueReceived,  # Dataset'te sonunda boşluk var
        'avg val received': request.avgValReceived,
        'total ether received': request.totalEtherReceived,
        # Balance
        'total ether balance': request.totalEtherBalance,
        # Contract values
        'min value sent to contract': request.minValueSentToContract,
        'max val sent to contract': request.maxValSentToContract,
        'avg value sent to contract': request.avgValueSentToContract,
        'total ether sent contracts': request.totalEtherSentContracts,
        # ERC20
        ' Total ERC20 tnxs': request.totalErc20Tnxs,  # Dataset'te başında boşluk var
        ' ERC20 total Ether received': request.erc20TotalEtherReceived,
        ' ERC20 total ether sent': request.erc20TotalEtherSent,
    }
    
    return feature_mapping


def get_feature_contributions(features_dict: dict, is_fraud: bool) -> List[FeatureContribution]:
    """
    Model'in karar vermesinde etkili olan feature'ları döndür
    Feature importance * actual value = contribution
    """
    contributions = []
    
    if ml_model is None or ml_feature_cols is None:
        return contributions
    
    # Model'in feature importance'larını al
    feature_importances = ml_model.feature_importances_
    
    # Her feature için contribution hesapla
    for i, col in enumerate(ml_feature_cols):
        importance = feature_importances[i]
        value = features_dict.get(col, 0)
        
        # Sadece önemli feature'ları al (importance > %1)
        if importance < 0.01:
            continue
            
        # Değer 0 ise skip (bilgi yok)
        if value == 0:
            continue
        
        # Contribution belirle
        # Yüksek değerler genelde fraud'a işaret eder (dataset'e göre)
        if importance > 0.05:  # Çok önemli feature
            contribution = "high_risk" if is_fraud else "low_risk"
        elif importance > 0.02:  # Orta önemli
            contribution = "moderate"
        else:
            contribution = "neutral"
        
        contributions.append(FeatureContribution(
            feature=col,
            importance=round(importance * 100, 2),  # Yüzde olarak
            value=round(float(value), 6) if isinstance(value, (int, float)) else 0,
            contribution=contribution
        ))
    
    # Importance'a göre sırala ve ilk 10'u al
    contributions.sort(key=lambda x: x.importance, reverse=True)
    return contributions[:10]


def get_readable_feature_name(feature: str) -> str:
    """Feature ismini okunabilir hale getir"""
    name_mapping = {
        'Sent tnx': 'Gönderilen İşlem Sayısı',
        'Received Tnx': 'Alınan İşlem Sayısı',
        'total Ether sent': 'Toplam Gönderilen ETH',
        'total ether received': 'Toplam Alınan ETH',
        'total ether balance': 'Toplam Bakiye',
        'Unique Sent To Addresses': 'Benzersiz Gönderim Adresi',
        'Unique Received From Addresses': 'Benzersiz Alım Adresi',
        'Time Diff between first and last (Mins)': 'Hesap Yaşı (dk)',
        'Avg min between sent tnx': 'Ort. Gönderim Aralığı',
        'Avg min between received tnx': 'Ort. Alım Aralığı',
        'avg val sent': 'Ort. Gönderim Değeri',
        'avg val received': 'Ort. Alım Değeri',
    }
    return name_mapping.get(feature, feature)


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


@app.get("/features")
async def get_features():
    """Model'in kullandığı feature'ları ve importance'larını döndür"""
    if ml_model is None or ml_feature_cols is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    feature_importances = ml_model.feature_importances_
    features = []
    
    for i, col in enumerate(ml_feature_cols):
        features.append({
            "name": col,
            "importance": round(feature_importances[i] * 100, 2)
        })
    
    # Importance'a göre sırala
    features.sort(key=lambda x: x["importance"], reverse=True)
    
    return {
        "total_features": len(features),
        "features": features
    }


@app.post("/predict", response_model=FraudCheckResponse)
async def predict_fraud(request: FraudCheckRequest):
    """
    Fraud detection endpoint
    Spring Boot'tan gelen request'i işle ve fraud tahmini yap
    Artık hangi feature'ların etkili olduğunu da döndürür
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
        
        # Feature contributions hesapla
        top_features = get_feature_contributions(features_dict, is_fraud)
        
        logger.info(
            f"Prediction for {request.address}: "
            f"fraud={is_fraud}, probability={fraud_prob:.4f}, "
            f"top_features={len(top_features)}"
        )
        
        # Response oluştur
        response = FraudCheckResponse(
            address=request.address,
            fraud=is_fraud,
            fraudProbability=fraud_prob,
            normalProbability=normal_prob,
            message="Prediction successful" if is_fraud else "Address appears normal",
            topFeatures=top_features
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
    """Birden fazla adres için toplu tahmin"""
    try:
        if ml_model is None or ml_scaler is None:
            raise HTTPException(status_code=503, detail="ML model not loaded")
        
        results = []
        for req in requests:
            result = await predict_fraud(req)
            results.append(result)
        
        return {
            "count": len(results),
            "results": results
        }
        
    except Exception as e:
        logger.error(f"Batch prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Batch prediction failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=7900, reload=True)
