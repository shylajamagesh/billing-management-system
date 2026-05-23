import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function ViewProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    price: "",
    quantity: "",
    gst: "",
  });

  const [productIdSearch, setProductIdSearch] = useState("");
  const [nameSearch, setNameSearch] = useState("");
  const [priceSearch, setPriceSearch] = useState("");
  const [quantitySearch, setQuantitySearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchProducts = async () => {
    setLoading(true);

    try {
      const res = await API.get("/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(res.data);
    } catch {
      setIsError(true);
      setMessage("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesProductId = product.productId
      .toLowerCase()
      .includes(productIdSearch.toLowerCase());

    const matchesName = product.name
      .toLowerCase()
      .includes(nameSearch.toLowerCase());

    const matchesPrice =
      priceSearch === "" || String(product.price).includes(priceSearch);

    const matchesQuantity =
      quantitySearch === "" || String(product.quantity).includes(quantitySearch);

    const matchesLowStock = !lowStockOnly || product.quantity < 5;

    return (
      matchesProductId &&
      matchesName &&
      matchesPrice &&
      matchesQuantity &&
      matchesLowStock
    );
  });

  const clearFilters = () => {
    setProductIdSearch("");
    setNameSearch("");
    setPriceSearch("");
    setQuantitySearch("");
    setLowStockOnly(false);
  };

  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const res = await API.delete(`/products/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setIsError(false);
      setMessage(res.data.message);
      fetchProducts();
    } catch {
      setIsError(true);
      setMessage("Delete failed");
    }
  };

  const startEditing = (product) => {
    setEditingProductId(product._id);

    setEditForm({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      gst: product.gst,
    });
  };

  const cancelEditing = () => {
    setEditingProductId(null);

    setEditForm({
      name: "",
      price: "",
      quantity: "",
      gst: "",
    });
  };

  const updateProduct = async (id) => {
    try {
      const res = await API.put(`/products/${id}`, editForm, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setIsError(false);
      setMessage(res.data.message);
      setEditingProductId(null);
      fetchProducts();
    } catch {
      setIsError(true);
      setMessage("Update failed");
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">View Products</h2>
          <p className="text-muted mb-0">
            Manage products, stock quantity, GST, and low-stock alerts
          </p>
        </div>

        <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      {message && (
        <div className={`alert ${isError ? "alert-danger" : "alert-success"}`}>
          {message}
        </div>
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-light">
          <strong>Search & Filters</strong>
        </div>

        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Product ID</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search product ID"
                value={productIdSearch}
                onChange={(e) => setProductIdSearch(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Product Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search product name"
                value={nameSearch}
                onChange={(e) => setNameSearch(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Price</label>
              <input
                type="text"
                className="form-control"
                placeholder="Price"
                value={priceSearch}
                onChange={(e) => setPriceSearch(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Quantity</label>
              <input
                type="text"
                className="form-control"
                placeholder="Quantity"
                value={quantitySearch}
                onChange={(e) => setQuantitySearch(e.target.value)}
              />
            </div>

            <div className="col-md-2 d-flex align-items-end">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={() => setLowStockOnly(!lowStockOnly)}
                  id="lowStockCheck"
                />
                <label className="form-check-label" htmlFor="lowStockCheck">
                  Low stock only
                </label>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <button className="btn btn-sm btn-outline-danger" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Products</p>
              <h4 className="mb-0">{products.length}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Filtered Results</p>
              <h4 className="mb-0">{filteredProducts.length}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Low Stock Products</p>
              <h4 className="mb-0 text-danger">
                {products.filter((product) => product.quantity < 5).length}
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-light d-flex justify-content-between">
          <strong>Product List</strong>
          <span className="text-muted">{filteredProducts.length} records</span>
        </div>

        <div className="card-body p-0">
          {loading ? (
            <div className="p-4 text-center text-muted">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-4 text-center text-muted">No products found</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Product ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>GST</th>
                    <th>Status</th>
                    <th style={{ width: "180px" }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <span className="badge bg-secondary">
                          {product.productId}
                        </span>
                      </td>

                      <td>
                        {editingProductId === product._id ? (
                          <input
                            className="form-control form-control-sm"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                name: e.target.value,
                              })
                            }
                          />
                        ) : (
                          <strong>{product.name}</strong>
                        )}
                      </td>

                      <td>
                        {editingProductId === product._id ? (
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={editForm.price}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                price: e.target.value,
                              })
                            }
                          />
                        ) : (
                          `₹${product.price}`
                        )}
                      </td>

                      <td>
                        {editingProductId === product._id ? (
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={editForm.quantity}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                quantity: e.target.value,
                              })
                            }
                          />
                        ) : (
                          product.quantity
                        )}
                      </td>

                      <td>
                        {editingProductId === product._id ? (
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={editForm.gst}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gst: e.target.value,
                              })
                            }
                          />
                        ) : (
                          `${product.gst}%`
                        )}
                      </td>

                      <td>
                        {product.quantity < 5 ? (
                          <span className="badge bg-danger">Low Stock</span>
                        ) : (
                          <span className="badge bg-success">Available</span>
                        )}
                      </td>

                      <td>
                        {editingProductId === product._id ? (
                          <>
                            <button
                              className="btn btn-sm btn-success me-2"
                              onClick={() => updateProduct(product._id)}
                            >
                              Save
                            </button>

                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={cancelEditing}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn btn-sm btn-primary me-2"
                              onClick={() => startEditing(product)}
                            >
                              Edit
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => deleteProduct(product._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewProducts;