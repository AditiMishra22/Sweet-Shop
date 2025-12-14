def test_register_user(client):
    res = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "password": "password123"
    })

    assert res.status_code == 201
    assert "access_token" in res.json()
