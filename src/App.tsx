/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Printer, 
  History, 
  Package, 
  ShoppingCart, 
  ChevronRight, 
  User, 
  IndianRupee,
  Search,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Bill, BillItem, BaseUnit } from './types.ts';

const CURRENCY = '₹';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'products' | 'history'>('billing');
  const [currentBillItems, setCurrentBillItems] = useState<BillItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [isSuccessModal, setIsSuccessModal] = useState(false);

  // Handle browser back button for modals
  useEffect(() => {
    const handlePopState = () => {
      // If back button is pressed, close any open overlays
      if (selectedBill || isSuccessModal) {
        setSelectedBill(null);
        setIsSuccessModal(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedBill, isSuccessModal]);

  // Push history state when a modal/overlay opens
  useEffect(() => {
    if (selectedBill || isSuccessModal) {
      // We only push once when a modal opens
      window.history.pushState({ modalOpen: true }, '');
    }
  }, [selectedBill, isSuccessModal]);

  // Load data from localStorage
  useEffect(() => {
    const savedProducts = localStorage.getItem('products');
    const savedBills = localStorage.getItem('bills');
    
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      // Default starter products for better UX on first load
      const defaultProducts: Product[] = [
        { id: '1', name: 'Potato', baseUnit: 'kg', pricePerUnit: 100 },
        { id: '2', name: 'Fresh Milk', baseUnit: 'liter', pricePerUnit: 60 },
        { id: '3', name: 'Bread', baseUnit: 'piece', pricePerUnit: 40 }
      ];
      setProducts(defaultProducts);
      localStorage.setItem('products', JSON.stringify(defaultProducts));
    }
    
    if (savedBills) setBills(JSON.parse(savedBills));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('bills', JSON.stringify(bills));
  }, [bills]);

  // Product Management
  const [newProduct, setNewProduct] = useState({ name: '', price: '', unit: 'kg' as BaseUnit });
  
  const addProduct = () => {
    if (!newProduct.name || !newProduct.price) return;
    const product: Product = {
      id: crypto.randomUUID(),
      name: newProduct.name,
      pricePerUnit: parseFloat(newProduct.price),
      baseUnit: newProduct.unit,
    };
    setProducts([...products, product]);
    setNewProduct({ name: '', price: '', unit: 'kg' });
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const deleteBill = (id: string) => {
    if (confirm('Are you sure you want to delete this bill?')) {
      setBills(bills.filter(b => b.id !== id));
    }
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear ALL billing history? This cannot be undone.')) {
      setBills([]);
    }
  };

  // Billing Logic
  const [selectedProductId, setSelectedProductId] = useState('');
  const [saleQuantity, setSaleQuantity] = useState('');
  const [saleUnit, setSaleUnit] = useState('');

  // Update sale unit options when product changes
  useEffect(() => {
    const product = products.find(p => p.id === selectedProductId);
    if (product) {
      setSaleUnit(product.baseUnit);
    }
  }, [selectedProductId, products]);

  const addToBill = () => {
    const product = products.find(p => p.id === selectedProductId);
    if (!product || !saleQuantity || !saleUnit) return;

    let qty = parseFloat(saleQuantity);
    let calculatedPrice = 0;

    if (product.baseUnit === 'kg') {
      if (saleUnit === 'g') {
        calculatedPrice = (product.pricePerUnit / 1000) * qty;
      } else {
        calculatedPrice = product.pricePerUnit * qty;
      }
    } else if (product.baseUnit === 'liter') {
      if (saleUnit === 'ml') {
        calculatedPrice = (product.pricePerUnit / 1000) * qty;
      } else {
        calculatedPrice = product.pricePerUnit * qty;
      }
    } else {
      calculatedPrice = product.pricePerUnit * qty;
    }

    const newItem: BillItem = {
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      quantity: qty,
      saleUnit: saleUnit,
      ratePerBaseUnit: product.pricePerUnit,
      totalPrice: calculatedPrice,
    };

    setCurrentBillItems([...currentBillItems, newItem]);
    setSaleQuantity('');
    setSelectedProductId('');
  };

  const removeFromBill = (id: string) => {
    setCurrentBillItems(currentBillItems.filter(item => item.id !== id));
  };

  const billTotal = useMemo(() => {
    return currentBillItems.reduce((acc, item) => acc + item.totalPrice, 0);
  }, [currentBillItems]);

  const saveAndPrint = () => {
    if (!customerName || currentBillItems.length === 0) return;

    const newBill: Bill = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      customerName,
      date: new Date().toLocaleString(),
      items: currentBillItems,
      totalAmount: billTotal,
    };

    setBills([newBill, ...bills]);
    setSelectedBill(newBill);
    setIsSuccessModal(true);
    
    // Clear state
    setCurrentBillItems([]);
    setCustomerName('');
  };

  const printBill = () => {
    window.print();
  };

  const closePrintView = () => {
    setSelectedBill(null);
    setIsSuccessModal(false);
    // If we're closing manually and the history state was pushed, go back
    if (window.history.state?.modalOpen) {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 py-4 px-6 fixed top-0 w-full z-20 no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ShoppingCart className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Sujify Billing Pro</h1>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Premium Invoice System</p>
            </div>
          </div>
          
          <nav className="flex bg-gray-100 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('billing')}
              className={`px-4 py-1.5 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${activeTab === 'billing' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <ShoppingCart size={16} />
              Billing
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`px-4 py-1.5 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${activeTab === 'products' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Package size={16} />
              Products
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-4 py-1.5 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${activeTab === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <History size={16} />
              History
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 mt-32 md:mt-24 p-4 md:p-6 max-w-7xl mx-auto w-full mb-10 no-print">
        <AnimatePresence mode="wait">
          {activeTab === 'billing' && (
            <motion.div 
              key="billing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Bill Entry Section */}
              <div className="lg:col-span-2 space-y-6">
                <div className="card p-6">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <User size={20} className="text-blue-500" />
                    Customer Details
                  </h2>
                  <input 
                    type="text" 
                    placeholder="Enter Customer Name" 
                    className="input-field mb-4"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Product</label>
                      <select 
                        className="input-field" 
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                      >
                        <option value="">Choose item...</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({CURRENCY}{p.pricePerUnit}/{p.baseUnit})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Qty</label>
                      <input 
                        type="number" 
                        placeholder="Qty" 
                        className="input-field"
                        value={saleQuantity}
                        onChange={(e) => setSaleQuantity(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Unit</label>
                      <select 
                        className="input-field"
                        value={saleUnit}
                        onChange={(e) => setSaleUnit(e.target.value)}
                      >
                        {products.find(p => p.id === selectedProductId)?.baseUnit === 'kg' && (
                          <>
                            <option value="kg">kg</option>
                            <option value="g">g</option>
                          </>
                        )}
                        {products.find(p => p.id === selectedProductId)?.baseUnit === 'liter' && (
                          <>
                            <option value="liter">liter</option>
                            <option value="ml">ml</option>
                          </>
                        )}
                        {products.find(p => p.id === selectedProductId)?.baseUnit === 'piece' && (
                          <option value="piece">piece</option>
                        )}
                        {!selectedProductId && <option value="">-</option>}
                      </select>
                    </div>
                  </div>
                  <button 
                    onClick={addToBill}
                    className="btn-primary w-full mt-6"
                  >
                    <Plus size={18} />
                    Add Product to list
                  </button>
                </div>

                {/* Items List */}
                <div className="card">
                  <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-bold text-gray-700">Current Items</h3>
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-sm font-bold">
                      {currentBillItems.length} Items
                    </span>
                  </div>
                  {currentBillItems.length === 0 ? (
                    <div className="p-10 text-center text-gray-400">
                      <ShoppingCart size={48} className="mx-auto mb-2 opacity-20" />
                      <p>Start adding products to create a bill</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 text-left border-b border-gray-200">
                          <tr>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Item</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Rate</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Qty</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Total</th>
                            <th className="px-6 py-3"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {currentBillItems.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 font-medium text-gray-900">{item.productName}</td>
                              <td className="px-6 py-4 text-sm text-gray-500">{CURRENCY}{item.ratePerBaseUnit}</td>
                              <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                {item.quantity} {item.saleUnit}
                              </td>
                              <td className="px-6 py-4 text-sm font-bold text-gray-900">{CURRENCY}{item.totalPrice.toFixed(2)}</td>
                              <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => removeFromBill(item.id)}
                                  className="text-red-400 hover:text-red-600 p-1"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary Section */}
              <div className="lg:col-span-1">
                <div className="card sticky top-24 p-6 bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <FileText size={24} />
                    Final Bill
                  </h2>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center text-blue-100 italic">
                      <span>Customer</span>
                      <span className="font-bold underline text-white break-all">{customerName || 'No Name'}</span>
                    </div>
                    <div className="flex justify-between items-center text-blue-100 italic">
                      <span>Date</span>
                      <span className="font-bold text-white">{new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="h-px bg-blue-500/50 my-4"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg">Total Amount</span>
                      <span className="text-4xl font-black">{CURRENCY}{billTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button 
                    disabled={!customerName || currentBillItems.length === 0}
                    onClick={saveAndPrint}
                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl ${
                      !customerName || currentBillItems.length === 0 
                        ? 'bg-blue-400 opacity-50 cursor-not-allowed' 
                        : 'bg-white text-blue-700 hover:bg-blue-50'
                    }`}
                  >
                    <Printer size={20} />
                    Save & Print Out
                  </button>
                  
                  <p className="mt-4 text-center text-xs text-blue-200">
                    * Click above to save the record and open print view
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'products' && (
            <motion.div 
              key="products"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              <div className="lg:col-span-1">
                <div className="card p-6 bg-white sticky top-24">
                  <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-gray-900 underline decoration-blue-500 decoration-4 underline-offset-4">
                    <Plus className="text-blue-600" />
                    Add Product
                  </h2>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Product Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Potato, Milk, Pen" 
                        className="input-field" 
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Price ({CURRENCY})</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">{CURRENCY}</span>
                        <input 
                          type="number" 
                          placeholder="0.00" 
                          className="input-field pl-8"
                          value={newProduct.price}
                          onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Default Unit</label>
                      <select 
                        className="input-field"
                        value={newProduct.unit}
                        onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value as BaseUnit })}
                      >
                        <option value="kg">kilograms (kg)</option>
                        <option value="liter">liters (liter)</option>
                        <option value="piece">pieces (piece)</option>
                      </select>
                    </div>
                    <button onClick={addProduct} className="btn-primary w-full py-3.5 shadow-lg shadow-blue-100">
                      <Plus size={20} />
                      Save Product
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="card">
                  <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-bold text-gray-700">Inventory List</h3>
                    <div className="relative w-48">
                      <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="Search..." className="w-full pl-7 pr-3 py-1 bg-white border border-gray-200 rounded-md text-xs outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {products.length === 0 ? (
                      <div className="p-20 text-center">
                        <Package size={48} className="mx-auto mb-3 opacity-10 text-gray-500" />
                        <p className="text-gray-400 font-medium">No products registered yet</p>
                      </div>
                    ) : (
                      products.map((product) => (
                        <div key={product.id} className="p-4 flex justify-between items-center hover:bg-gray-50 group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold">
                              {product.name[0].toUpperCase()}
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{product.name}</h4>
                              <p className="text-sm text-gray-500 capitalize">{product.baseUnit}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div className="text-right">
                              <p className="text-sm font-bold text-gray-900">{CURRENCY}{product.pricePerUnit}</p>
                              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">per {product.baseUnit}</p>
                            </div>
                            <button 
                              onClick={() => deleteProduct(product.id)}
                              className="text-gray-300 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-all"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="max-w-4xl mx-auto w-full"
            >
              <div className="card divide-y divide-gray-100">
                <div className="p-6 flex justify-between items-center bg-gray-50">
                  <div>
                    <h2 className="text-lg font-bold">Billing History</h2>
                    <p className="text-xs text-gray-500 font-medium">Total Revenue: <span className="text-green-600 font-bold">{CURRENCY}{bills.reduce((a, b) => a + b.totalAmount, 0).toFixed(2)}</span></p>
                  </div>
                  {bills.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="btn-danger py-1.5 px-3 text-xs"
                    >
                      <Trash2 size={14} />
                      Clear All History
                    </button>
                  )}
                </div>
                {bills.length === 0 ? (
                  <div className="p-20 text-center">
                    <History size={48} className="mx-auto mb-3 opacity-10" />
                    <p className="text-gray-400">No records found</p>
                  </div>
                ) : (
                  bills.map((bill) => (
                    <div key={bill.id} className="p-4 flex items-center justify-between hover:bg-gray-50 group transition-all">
                      <div className="flex items-center gap-4">
                        <div className="bg-white border border-gray-200 w-12 h-12 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold text-gray-400 shadow-sm">
                          <span className="text-gray-900 text-sm leading-tight inline-block">INV</span>
                          #{bill.id.split('-')[1] || bill.id.slice(-4)}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{bill.customerName}</h4>
                          <p className="text-xs text-gray-400">{bill.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right mr-2">
                          <p className="font-bold text-blue-600">{CURRENCY}{bill.totalAmount.toFixed(2)}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{bill.items.length} Items</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedBill(bill)}
                            className="bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2"
                          >
                            View
                            <ChevronRight size={14} />
                          </button>
                          <button 
                            onClick={() => deleteBill(bill.id)}
                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete Bill"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Success Modal */}
      <AnimatePresence>
        {isSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Invoice Saved!</h2>
              <p className="text-gray-500 mb-8 leading-relaxed">The bill for <span className="font-bold text-gray-800">{customerName}</span> has been saved and is ready for print.</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={printBill}
                  className="btn-primary w-full py-4 text-lg"
                >
                  <Printer size={20} />
                  Print Out Now
                </button>
                <button 
                  onClick={closePrintView}
                  className="btn-secondary w-full py-3"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print View / Invoice Overlay */}
      <AnimatePresence>
        {selectedBill && (
          <div className={`fixed inset-0 z-[100] bg-white overflow-y-auto ${!isSuccessModal ? 'block' : 'print-only'}`}>
            <div className="max-w-3xl mx-auto p-4 md:p-12 mb-20">
              <div className="flex justify-between items-start mb-12 no-print">
                <button onClick={closePrintView} className="btn-secondary">
                  <ArrowLeft size={18} />
                  Go Back
                </button>
                <button onClick={printBill} className="btn-primary">
                  <Printer size={18} />
                  Print PDF
                </button>
              </div>

              {/* Actual Bill Template */}
              <div className="p-8 border-2 border-gray-900 relative">
                <div className="absolute top-0 right-0 bg-gray-900 text-white px-4 py-1 text-xs font-bold uppercase">Tax Invoice</div>
                
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h1 className="text-3xl font-black tracking-tighter text-gray-900">SUJIFY BILLING PRO</h1>
                    <p className="text-sm font-medium text-gray-500 italic">Advanced Retail Solutions</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-400">Invoice ID</p>
                    <p className="text-lg font-black text-blue-600">#{selectedBill.id}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10 mb-12 border-t border-b border-gray-100 py-8">
                  <div>
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Bill To</h3>
                    <p className="text-xl font-black text-gray-900">{selectedBill.customerName}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Issue Date</h3>
                    <p className="text-lg font-bold text-gray-800">{selectedBill.date}</p>
                  </div>
                </div>

                <table className="w-full mb-12">
                  <thead>
                    <tr className="border-b-2 border-gray-900 text-left">
                      <th className="py-2 text-xs font-black uppercase tracking-widest">S.No</th>
                      <th className="py-2 text-xs font-black uppercase tracking-widest">Description</th>
                      <th className="py-2 text-xs font-black uppercase tracking-widest text-right">Rate</th>
                      <th className="py-2 text-xs font-black uppercase tracking-widest text-right">Quantity</th>
                      <th className="py-2 text-xs font-black uppercase tracking-widest text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedBill.items.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="py-4 text-sm font-medium text-gray-400">{idx + 1}</td>
                        <td className="py-4 text-base font-bold text-gray-900">{item.productName}</td>
                        <td className="py-4 text-sm text-gray-600 text-right">{CURRENCY}{item.ratePerBaseUnit}</td>
                        <td className="py-4 text-sm text-gray-900 font-bold text-right">{item.quantity} {item.saleUnit}</td>
                        <td className="py-4 text-base font-black text-gray-900 text-right">{CURRENCY}{item.totalPrice.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-end pt-6 border-t-4 border-gray-900">
                  <div className="w-64 space-y-3">
                    <div className="flex justify-between text-sm font-bold text-gray-400 uppercase tracking-widest">
                      <span>Subtotal</span>
                      <span className="text-gray-900">{CURRENCY}{selectedBill.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-gray-400 uppercase tracking-widest">
                      <span>Tax (0%)</span>
                      <span className="text-gray-900">{CURRENCY}0.00</span>
                    </div>
                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center bg-gray-900 text-white p-4 -mr-8 -mb-8 mt-4 rounded-tl-2xl">
                      <span className="text-sm font-black italic">GRAND TOTAL</span>
                      <span className="text-3xl font-black">{CURRENCY}{selectedBill.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-20 pt-10 border-t border-gray-100 text-center">
                  <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-[0.2em]">Authorized Signature</p>
                  <p className="text-lg font-black text-gray-900 italic">Sujify Billing Pro Team</p>
                  <div className="mt-6 flex justify-center gap-4 text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                    <span>* Digital Copy</span>
                    <span>* Offline Valid</span>
                    <span>* System Generated</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Nav Overlay (Optional enhancer) */}
      <footer className="md:hidden fixed bottom-4 right-4 z-40 no-print">
         <button 
          onClick={() => setActiveTab('billing')}
          className="bg-blue-600 text-white p-4 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
         >
           <ShoppingCart size={24} />
         </button>
      </footer>
    </div>
  );
}
