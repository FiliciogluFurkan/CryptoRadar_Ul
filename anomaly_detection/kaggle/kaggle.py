import kagglehub

# Download latest version
path = kagglehub.dataset_download("vagifa/ethereum-frauddetection-dataset")

print("Path to dataset files:", path)