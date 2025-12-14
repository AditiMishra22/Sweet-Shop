def test_create_sweet(client, auth_headers):
    res = client.post(
        "/api/sweets/",
        json={
            "name": "Rasgulla",
            "category": "Bengali",
            "price": 10.5,
            "quantity": 5
        },
        headers=auth_headers
    )

    assert res.status_code == 201
    assert res.json()["name"] == "Rasgulla"


def test_purchase_sweet_reduces_quantity(client, auth_headers):
    sweet = client.post(
        "/api/sweets/",
        json={
            "name": "Ladoo",
            "category": "Indian",
            "price": 5,
            "quantity": 2
        },
        headers=auth_headers
    ).json()

    res = client.post(
        f"/api/sweets/{sweet['id']}/purchase",
        headers=auth_headers
    )

    assert res.status_code == 200
    assert res.json()["quantity"] == 1


def test_purchase_out_of_stock(client, auth_headers):
    sweet = client.post(
        "/api/sweets/",
        json={
            "name": "Barfi",
            "category": "Indian",
            "price": 15,
            "quantity": 0
        },
        headers=auth_headers
    ).json()

    res = client.post(
        f"/api/sweets/{sweet['id']}/purchase",
        headers=auth_headers
    )

    assert res.status_code == 400


def test_search_sweet_by_name(client, auth_headers):
    res = client.get(
        "/api/sweets/search?name=ras",
        headers=auth_headers
    )

    assert res.status_code == 200
