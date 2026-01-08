import pandas as pd

# Dataset'i yükle
df = pd.read_csv('transaction_dataset.csv')

print(f"Orijinal sütunlar: {df.columns.tolist()}")

# Unnamed kolonlarını çıkar
df = df.loc[:, ~df.columns.str.contains('^Unnamed')]

# Index'i çıkar (eğer feature olarak varsa)
if 'Index' in df.columns:
    df = df.drop('Index', axis=1)

print(f"\nTemizlenmiş sütunlar: {df.columns.tolist()}")
print(f"Toplam sütun sayısı: {len(df.columns)}")

# Temizlenmiş dataseti kaydet
df.to_csv('transaction_dataset_clean.csv', index=False)
print("\n✓ Temizlenmiş dataset kaydedildi: transaction_dataset_clean.csv")