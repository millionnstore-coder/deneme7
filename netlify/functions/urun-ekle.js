// netlify/functions/urun-ekle.js
exports.handler = async (event) => {
    // Güvenlik: Sadece POST metoduyla gelen istekleri kabul et
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Sadece POST' };

    try {
        // Admin panelinden gönderdiğimiz başlık, fiyat ve GÖRSEL LİNKİNİ alıyoruz
        const { title, price, imageUrl } = JSON.parse(event.body);
        
        // Kendi PAT Anahtarın (Buna dokunmuyoruz, doğru olan bu)
        const SHOPIER_PAT = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJhYWVmNTExNzE5YzZkMzgyNTA2MTg0ZDJiMDZhYTg3NSIsImp0aSI6ImUwMWNiZjZiNzgzZjY2ODEwYTZiNWYyYjI3M2ExNzRmNjE2ZjExYmY0ZjA2M2E3ZjQ0YjdlNGFmNDQ4MmYzNTQ2ZDIxN2JlMzljOGYyYzIwZTJiOTFmZmFhYTk1NTRiMTY0NDk5YmNjYjZhMmYwODc2NTk5Mzg4MDY4MWU4M2FhNWYxOGVkMGEwY2E2OTdjYzQ2MGU1NWVlN2YwYjQ5MzYiLCJpYXQiOjE3NzI3Mzg0NzUsIm5iZiI6MTc3MjczODQ3NSwiZXhwIjoxOTMwNTIzMjM1LCJzdWIiOjIxMzgxNjIsInNjb3BlcyI6WyJvcmRlcnM6cmVhZCIsIm9yZGVyczp3cml0ZSIsInByb2R1Y3RzOnJlYWQiLCJwcm9kdWN0czp3cml0ZSIsInNoaXBwaW5nczpyZWFkIiwic2hpcHBpbmdzOndyaXRlIiwiZGlzY291bnRzOnJlYWQiLCJkaXNjb3VudHM6d3JpdGUiLCJwYXlvdXRzOnJlYWQiLCJyZWZ1bmRzOnJlYWQiLCJyZWZ1bmRzOndyaXRlIiwic2hvcDpyZWFkIiwic2hvcDp3cml0ZSJdfQ.JvUFrHWp3uF49nTMf1-49gkYBPcXPZ9VGrmIK-IzSBqTcP2R4wj1K2Imv_K3YItQiyPRW8ETJU1A8GDhRvoOc4CERRZsRioNDVwS_Hn2JjZlmt6wFgnPPSTgN4WJo_O2iJg1MTjTEvmfRohyJP1mngtAyaWlm_WjFnHnTjfxvLq3MZDWYEH0DDb5PdAUXQU3RZzulp2adjRTihZEFRkQXtgzHlJeGqxt3lfXDSKNtB0JzWrrykzC2AJGbd9VhkN70P6QE38ENV884ap9rrq8_1-mccGjnK6Cv94inDZdfFY12Q5DJoIH-7htVTfdRjrtbT2cfBN3xClxWQaRdSyc5g";

        // Shopier'in istediği kusursuz şema (Eksik placement parametresi eklendi)
        const shopierPayload = {
            title: title,
            type: "physical", // Dökümana göre zorunlu
            shippingPayer: "sellerPays", // Dökümana göre zorunlu
            stockQuantity: 999, // Stoğu 999 yapıp bitmesini engelliyoruz
            priceData: { // Dökümana göre zorunlu obje
                currency: "TRY",
                price: price.toString() // API formatı için metne çevrildi
            },
            media: [ // Dökümana göre zorunlu dizi
                {
                    type: "image",
                    url: imageUrl,
                    placement: 1 // EKSİK OLAN VİDA BURASIYDI: Görselin 1. sırada olduğunu belirttik
                }
            ]
        };

        // Modern fetch ile Shopier kapısına dayanıyoruz
        const response = await fetch('https://api.shopier.com/v1/products', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${SHOPIER_PAT}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(shopierPayload)
        });

        const data = await response.json();
        
        // İşlem başarılıysa Shopier'in bize direkt verdiği 'url'yi (satın alma linki) alıp yolluyoruz
        if (response.ok && data.url) {
            return {
                statusCode: 200,
                body: JSON.stringify({ success: true, link: data.url })
            };
        } else {
            // Bir hata olursa, admin panelindeki hata kutusunda şak diye göreceğiz
            return {
                statusCode: response.status,
                body: JSON.stringify({ error: "Shopier Linki Alınamadı", details: data })
            };
        }
    } catch (error) {
        // Sunucu çökme durumunda loglanacak hata
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
};