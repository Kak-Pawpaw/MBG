import matplotlib.pyplot as plt
from skimage.io import imread
from skimage.color import rgb2gray
import numpy as np

# Membaca citra
citra1 = rgb2gray(imread("mobil.jpg"))
citra2 = rgb2gray(imread("boneka2.jpg"))

print('Shape citra 1 :', citra1.shape)
print('Shape citra 2 :', citra2.shape)

# Menampilkan citra asli
fig, axes = plt.subplots(1, 2, figsize=(10, 5))
ax = axes.ravel()

ax[0].imshow(citra1, cmap='gray')
ax[0].set_title("Citra 1")

ax[1].imshow(citra2, cmap='gray')
ax[1].set_title("Citra 2")

plt.tight_layout()

# Salinan citra
copyCitra1 = citra1.copy().astype(float)
copyCitra2 = citra2.copy().astype(float)

# Ukuran citra
m1, n1 = copyCitra1.shape
m2, n2 = copyCitra2.shape

# Output
output1 = np.zeros((m1, n1))
output2 = np.zeros((m2, n2))

print('Shape copy citra 1 :', copyCitra1.shape)
print('Shape output citra 1 :', output1.shape)

print('Shape copy citra 2 :', copyCitra2.shape)
print('Shape output citra 2 :', output2.shape)

# Filter rata-rata 3x3 untuk citra 1
for baris in range(1, m1 - 1):
    for kolom in range(1, n1 - 1):

        jumlah = (
            copyCitra1[baris-1, kolom-1] +
            copyCitra1[baris-1, kolom] +
            copyCitra1[baris-1, kolom+1] +
            copyCitra1[baris, kolom-1] +
            copyCitra1[baris, kolom] +
            copyCitra1[baris, kolom+1] +
            copyCitra1[baris+1, kolom-1] +
            copyCitra1[baris+1, kolom] +
            copyCitra1[baris+1, kolom+1]
        )

        output1[baris, kolom] = jumlah / 9

# Filter rata-rata 3x3 untuk citra 2
for baris in range(1, m2 - 1):
    for kolom in range(1, n2 - 1):

        jumlah = (
            copyCitra2[baris-1, kolom-1] +
            copyCitra2[baris-1, kolom] +
            copyCitra2[baris-1, kolom+1] +
            copyCitra2[baris, kolom-1] +
            copyCitra2[baris, kolom] +
            copyCitra2[baris, kolom+1] +
            copyCitra2[baris+1, kolom-1] +
            copyCitra2[baris+1, kolom] +
            copyCitra2[baris+1, kolom+1]
        )

        output2[baris, kolom] = jumlah / 9

# Menampilkan hasil
fig, axes = plt.subplots(2, 2, figsize=(10, 10))
ax = axes.ravel()

ax[0].imshow(citra1, cmap='gray')
ax[0].set_title("Input Citra 1")

ax[1].imshow(citra2, cmap='gray')
ax[1].set_title("Input Citra 2")

ax[2].imshow(output1, cmap='gray')
ax[2].set_title("Output Citra 1")

ax[3].imshow(output2, cmap='gray')
ax[3].set_title("Output Citra 2")

plt.tight_layout()
plt.show()