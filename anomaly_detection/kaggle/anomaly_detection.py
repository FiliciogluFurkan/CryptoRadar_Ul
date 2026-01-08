import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
import pickle
import matplotlib.pyplot as plt
import seaborn as sns

class FraudDetectionModel:
    def __init__(self):
        """
        Ethereum Fraud Detection Model
        Sadece dataset üzerinden eğitim ve prediction
        """
        self.model = None
        self.scaler = None
        self.feature_cols = None
        
    def load_and_prepare_data(self, csv_path):
        """
        Dataset'i yükle ve hazırla
        """
        print(f"Dataset yükleniyor: {csv_path}")
        df = pd.read_csv(csv_path)
        
        print(f"Toplam satır: {len(df)}")
        print(f"Toplam sütun: {len(df.columns)}")
        
        # FLAG sütununu kontrol et
        if 'FLAG' not in df.columns:
            raise ValueError("Dataset'te FLAG sütunu bulunamadı!")
        
        print(f"\nFLAG dağılımı:")
        print(df['FLAG'].value_counts())
        print(f"Fraud oranı: {df['FLAG'].mean():.2%}")
        
        return df
    
    def train_model(self, csv_path, test_size=0.2, random_state=42):
        """
        Model eğitimi
        """
        # Veriyi yükle
        df = self.load_and_prepare_data(csv_path)
        
        # Özellik seçimi - sayısal kolonlar
        feature_cols = [col for col in df.columns 
                       if col not in ['Index', 'Address', 'FLAG']]
        
        # Sadece sayısal kolonları al
        numeric_cols = []
        for col in feature_cols:
            if df[col].dtype in ['int64', 'float64', 'int32', 'float32']:
                numeric_cols.append(col)
        
        self.feature_cols = numeric_cols
        print(f"\nKullanılan özellik sayısı: {len(self.feature_cols)}")
        
        # X ve y hazırla
        X = df[self.feature_cols].fillna(0)
        y = df['FLAG']
        
        # Veri bölme
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )
        
        print(f"\nEğitim seti: {len(X_train)} satır")
        print(f"Test seti: {len(X_test)} satır")
        
        # Normalizasyon
        print("\nVeriler normalize ediliyor...")
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Model eğitimi
        print("\nModel eğitimi başlıyor...")
        self.model = RandomForestClassifier(
            n_estimators=200,
            max_depth=20,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=random_state,
            n_jobs=-1,
            verbose=1
        )
        
        self.model.fit(X_train_scaled, y_train)
        
        # Tahminler
        y_train_pred = self.model.predict(X_train_scaled)
        y_test_pred = self.model.predict(X_test_scaled)
        
        y_train_proba = self.model.predict_proba(X_train_scaled)[:, 1]
        y_test_proba = self.model.predict_proba(X_test_scaled)[:, 1]
        
        # Model performansı
        print("\n" + "="*60)
        print("MODEL PERFORMANSI")
        print("="*60)
        
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        print(f"\nEğitim Doğruluğu: {train_score:.4f}")
        print(f"Test Doğruluğu: {test_score:.4f}")
        
        if len(np.unique(y_test)) > 1:
            train_auc = roc_auc_score(y_train, y_train_proba)
            test_auc = roc_auc_score(y_test, y_test_proba)
            print(f"Eğitim AUC: {train_auc:.4f}")
            print(f"Test AUC: {test_auc:.4f}")
        
        print("\n" + "-"*60)
        print("TEST SETİ DETAYLI RAPOR")
        print("-"*60)
        print(classification_report(y_test, y_test_pred, 
                                   target_names=['Normal', 'Fraud']))
        
        # Confusion Matrix
        cm = confusion_matrix(y_test, y_test_pred)
        print("\nConfusion Matrix:")
        print(cm)
        
        # Feature Importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_cols,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\n" + "-"*60)
        print("EN ÖNEMLİ 15 ÖZELLİK")
        print("-"*60)
        print(feature_importance.head(15).to_string(index=False))
        
        return {
            'train_accuracy': train_score,
            'test_accuracy': test_score,
            'feature_importance': feature_importance,
            'X_test': X_test,
            'y_test': y_test,
            'y_pred': y_test_pred,
            'y_proba': y_test_proba
        }
    
    def save_model(self, path='fraud_model.pkl'):
        """Model ve scaler'ı kaydet"""
        if self.model is None:
            raise ValueError("Önce model eğitilmeli!")
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'feature_cols': self.feature_cols
        }
        
        with open(path, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"\n✓ Model kaydedildi: {path}")
    
    def load_model(self, path):
        """Kaydedilmiş modeli yükle"""
        with open(path, 'rb') as f:
            model_data = pickle.load(f)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.feature_cols = model_data['feature_cols']
        
        print(f"✓ Model yüklendi: {path}")
        print(f"✓ Özellik sayısı: {len(self.feature_cols)}")
    
    def predict(self, X):
        """
        Yeni veri için tahmin
        X: DataFrame veya numpy array
        """
        if self.model is None:
            raise ValueError("Model eğitilmemiş veya yüklenmemiş!")
        
        # DataFrame ise
        if isinstance(X, pd.DataFrame):
            X = X[self.feature_cols].fillna(0)
        
        # Normalize et
        X_scaled = self.scaler.transform(X)
        
        # Tahmin
        predictions = self.model.predict(X_scaled)
        probabilities = self.model.predict_proba(X_scaled)
        
        return predictions, probabilities
    
    def predict_single(self, features_dict):
        """
        Tek bir transaction için tahmin
        features_dict: Özellik sözlüğü
        """
        # Feature vector oluştur
        feature_vector = []
        for col in self.feature_cols:
            feature_vector.append(features_dict.get(col, 0))
        
        feature_vector = np.array(feature_vector).reshape(1, -1)
        feature_vector_scaled = self.scaler.transform(feature_vector)
        
        prediction = self.model.predict(feature_vector_scaled)[0]
        probability = self.model.predict_proba(feature_vector_scaled)[0]
        
        return {
            'is_fraud': bool(prediction),
            'fraud_probability': float(probability[1]),
            'normal_probability': float(probability[0])
        }
    
    def analyze_dataset(self, csv_path, output_file='fraud_predictions.csv'):
        """
        Tüm dataset üzerinde analiz yap ve sonuçları kaydet
        """
        print(f"\nDataset analizi başlıyor: {csv_path}")
        df = pd.read_csv(csv_path)
        
        # Özellikleri hazırla
        X = df[self.feature_cols].fillna(0)
        
        # Tahmin
        predictions, probabilities = self.predict(X)
        
        # Sonuçları ekle
        df['predicted_fraud'] = predictions
        df['fraud_probability'] = probabilities[:, 1]
        df['normal_probability'] = probabilities[:, 0]
        
        # Kaydet
        df.to_csv(output_file, index=False)
        
        print(f"\n✓ Sonuçlar kaydedildi: {output_file}")
        print(f"\nTahmin özeti:")
        print(df['predicted_fraud'].value_counts())
        print(f"\nOrtalama fraud olasılığı: {df['fraud_probability'].mean():.4f}")
        
        # En yüksek fraud olasılıklı kayıtlar
        print("\nEn yüksek 10 fraud olasılığı:")
        top_frauds = df.nlargest(10, 'fraud_probability')[
            ['Address', 'fraud_probability', 'predicted_fraud']
        ]
        print(top_frauds.to_string(index=False))
        
        return df


# KULLANIM ÖRNEĞİ
if __name__ == "__main__":
    
    # Model oluştur
    detector = FraudDetectionModel()
    
    # Model eğit
    print("="*60)
    print("ETH FRAUD DETECTION - MODEL EĞİTİMİ")
    print("="*60)
    
    results = detector.train_model('transaction_dataset_clean.csv')  # Kendi CSV dosyanızın yolu
    
    # Modeli kaydet
    detector.save_model('ethereum_fraud_model.pkl')
    
    print("\n" + "="*60)
    print("EĞİTİM TAMAMLANDI!")
    print("="*60)
    
    # TEK BİR TRANSACTION İÇİN TAHMİN ÖRNEĞİ
    print("\n--- Örnek Tahmin ---")
    example_features = {
        'Sent tnx': 50,
        'Received Tnx': 30,
        'total Ether sent': 100.5,
        'total ether received': 85.3,
        'Unique Sent To Addresses': 25,
        'Unique Received From Addresses': 15,
        # ... diğer özellikler
    }
    
    prediction = detector.predict_single(example_features)
    print(f"Fraud: {prediction['is_fraud']}")
    print(f"Fraud Olasılığı: {prediction['fraud_probability']:.2%}")
    
    # YENİ DATASET ANALİZİ
    # detector.analyze_dataset('new_data.csv', 'predictions.csv')


# DAHA SONRA MODEL YÜKLEYEREK KULLANIM
"""
# Eğitilmiş modeli yükle
detector = FraudDetectionModel()
detector.load_model('ethereum_fraud_model.pkl')

# Yeni veri analizi
detector.analyze_dataset('new_ethereum_data.csv', 'fraud_results.csv')

# veya tek tahmin
result = detector.predict_single(features_dict)
"""