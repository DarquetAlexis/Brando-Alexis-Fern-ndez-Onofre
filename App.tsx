
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingBag, 
  History as HistoryIcon, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  User,
  Menu as MenuIcon,
  X,
  ChefHat,
  Clock,
  Check,
  ChevronDown,
  AlertTriangle,
  Zap,
  Flame,
  UtensilsCrossed,
  // Fix: Added IceCream to the imports from lucide-react
  IceCream
} from 'lucide-react';
import { Category, Product, OrderItem, Order, SellerRole, FrappeType, CrepeType } from './types';
import { PRODUCTS, INGREDIENTS, QUICK_NAMES, COLORS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'menu' | 'history' | 'cook'>('menu');
  const [activeCategory, setActiveCategory] = useState<Category | null>('Crepas Especiales');
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [sellerRole, setSellerRole] = useState<SellerRole | null>(null);
  const [isNameModalOpen, setIsNameModalOpen] = useState<boolean>(true);
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [isCategoryCollapsed, setIsCategoryCollapsed] = useState<boolean>(false);

  // Inventario local para demostración
  const [productInventory, setProductInventory] = useState<Record<string, Product>>(() => {
    return PRODUCTS.reduce((acc, p) => ({ ...acc, [p.id]: { ...p, outOfStock: false, outOfStockSizes: [], outOfStockMilks: [] } }), {});
  });

  // Modals
  const [isCrepeModalOpen, setIsCrepeModalOpen] = useState<boolean>(false);
  const [isFrappeModalOpen, setIsFrappeModalOpen] = useState<boolean>(false);
  const [recommendation, setRecommendation] = useState<Product | null>(null);
  
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [frappeSize, setFrappeSize] = useState<'Mediano' | 'Grande'>('Grande');
  const [frappeMilk, setFrappeMilk] = useState<'Entera' | 'Deslactosada'>('Entera');

  const total = useMemo(() => {
    return currentOrder.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }, [currentOrder]);

  const addToOrder = (item: OrderItem) => {
    setCurrentOrder(prev => {
      const existing = prev.find(i => 
        i.productId === item.productId && 
        JSON.stringify(i.customizations) === JSON.stringify(item.customizations)
      );
      if (existing) {
        return prev.map(i => i === existing ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, item];
    });
  };

  const updateQuantity = (index: number, delta: number) => {
    setCurrentOrder(prev => {
      const updated = [...prev];
      updated[index].quantity = Math.max(1, updated[index].quantity + delta);
      return updated;
    });
  };

  const removeItem = (index: number) => {
    setCurrentOrder(prev => prev.filter((_, i) => i !== index));
  };

  const handleFinishOrder = () => {
    if (currentOrder.length === 0 || !sellerRole) return;
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: customerName || 'Sin Nombre',
      sellerRole: sellerRole,
      items: [...currentOrder],
      total: total,
      timestamp: new Date(),
    };
    setOrderHistory(prev => [newOrder, ...prev]);
    setPendingOrders(prev => [...prev, newOrder]);
    setCurrentOrder([]);
    setCustomerName('');
    setIsNameModalOpen(true);
    setShowConfirmation(true);
    setTimeout(() => setShowConfirmation(false), 3000);
  };

  const toggleProductStock = (productId: string) => {
    setProductInventory(prev => ({
      ...prev,
      [productId]: { ...prev[productId], outOfStock: !prev[productId].outOfStock }
    }));
  };

  const toggleSizeStock = (productId: string, size: string) => {
    setProductInventory(prev => {
      const current = prev[productId].outOfStockSizes || [];
      const updated = current.includes(size) ? current.filter(s => s !== size) : [...current, size];
      return { ...prev, [productId]: { ...prev[productId], outOfStockSizes: updated } };
    });
  };

  const toggleMilkStock = (productId: string, milk: string) => {
    setProductInventory(prev => {
      const current = prev[productId].outOfStockMilks || [];
      const updated = current.includes(milk) ? current.filter(m => m !== milk) : [...current, milk];
      return { ...prev, [productId]: { ...prev[productId], outOfStockMilks: updated } };
    });
  };

  const findRecommendation = (baseProduct: Product): Product | null => {
    const list = Object.values(productInventory).filter(p => 
      p.category === baseProduct.category && 
      p.id !== baseProduct.id && 
      !p.outOfStock
    );
    if (list.length > 0) return list[0];
    return null;
  };

  const addFrappeToOrder = () => {
    if (!selectedProduct) return;
    const price = frappeSize === 'Grande' 
      ? (selectedProduct.prices?.grande || 0) 
      : (selectedProduct.prices?.mediano || 0);
    
    addToOrder({
      id: Math.random().toString(36).substr(2, 5),
      productId: selectedProduct.id,
      name: `${selectedProduct.name} (${frappeSize === 'Grande' ? '16 oz' : '14 oz'})`,
      price: price,
      quantity: 1,
      customizations: {
        size: frappeSize,
        milk: frappeMilk
      }
    });
    setIsFrappeModalOpen(false);
  };

  const toggleIngredient = (name: string) => {
    setSelectedIngredients(prev => 
      prev.includes(name) ? prev.filter(i => i !== name) : [...prev, name]
    );
  };

  const addCrepeToOrder = () => {
    if (!selectedProduct) return;
    addToOrder({
      id: Math.random().toString(36).substr(2, 5),
      productId: selectedProduct.id,
      name: selectedProduct.id === 'crepe-custom' ? 'Crepa Personalizada' : selectedProduct.name,
      price: selectedProduct.price || 0,
      quantity: 1,
      customizations: {
        ingredients: selectedIngredients
      }
    });
    setIsCrepeModalOpen(false);
  };

  const handleProductClick = (product: Product) => {
    const inv = productInventory[product.id];
    
    if (sellerRole === 'Jefe') {
      toggleProductStock(product.id);
      return;
    }

    if (inv.outOfStock) {
      setRecommendation(findRecommendation(product));
      return;
    }

    if (product.category === 'Frappes') {
      setSelectedProduct(inv);
      setFrappeSize('Grande');
      setFrappeMilk('Entera');
      setIsFrappeModalOpen(true);
    } else if (product.id === 'crepe-custom' || product.id === 'em-trosos' || product.id === 'em-waffle' || product.id === 'em-hotcakes' || product.category === 'Crepas Especiales') {
      if (product.category === 'Crepas Especiales') {
        // Para crepas especiales ya definidas, simplemente agregar
        addToOrder({
          id: Math.random().toString(36).substr(2, 5),
          productId: product.id,
          name: product.name,
          price: product.price || 0,
          quantity: 1,
          customizations: { ingredients: [product.description || ''] }
        });
      } else {
        setSelectedProduct(inv);
        setSelectedIngredients([]);
        setIsCrepeModalOpen(true);
      }
    } else {
      addToOrder({
        id: Math.random().toString(36).substr(2, 5),
        productId: product.id,
        name: product.name,
        price: product.price || 0,
        quantity: 1
      });
    }
  };

  const categories: Category[] = [
    'Crepas Especiales',
    'Crepas Personalizadas',
    'Frappes',
    'Empalaga',
    'Chamoyadas',
    'Sodas Italianas',
    'Productos Calientes'
  ];

  const frappeGroups: FrappeType[] = ['Básicos', 'Premium', 'Especial'];
  const crepeGroups: CrepeType[] = ['Dulces Especiales', 'Saladas'];

  return (
    <div className="flex flex-col h-screen overflow-hidden text-white bg-[#2e0671] relative">
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none z-0" style={{ 
        backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png')`,
        backgroundRepeat: 'repeat'
      }}></div>

      {!sellerRole && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 backdrop-blur-3xl bg-[#2e0671]/80">
          <div className="bg-[#6C4A8D] w-full max-w-lg p-10 rounded-[4rem] shadow-2xl border-4 border-[#D994F8] text-center">
            <img src="input_file_0.png" className="w-28 h-28 mx-auto mb-6 animate-bounce" alt="Dulce Bocado" />
            <h2 className="text-3xl font-black text-[#D994F8] mb-8 uppercase tracking-tighter italic">Dulce Bocado POS</h2>
            <div className="grid grid-cols-1 gap-3">
              <button onClick={() => setSellerRole('Jefe')} className="bg-[#F6A9C5] text-[#2e0671] py-5 rounded-[2rem] font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-xl uppercase">👑 Modo Jefe</button>
              <button onClick={() => setSellerRole('Ayudante')} className="bg-[#D994F8] text-[#2e0671] py-5 rounded-[2rem] font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-xl uppercase">🙋 Ayudante</button>
              <button onClick={() => { setSellerRole('Cocinero'); setActiveTab('cook'); }} className="bg-white text-[#2e0671] py-5 rounded-[2rem] font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3 uppercase italic"><ChefHat /> Cocina</button>
            </div>
          </div>
        </div>
      )}

      <header className="flex items-center justify-between p-3 md:p-4 bg-[#6C4A8D] shadow-2xl border-b-4 border-[#D994F8]/40 z-10">
        <div className="flex items-center gap-2 md:gap-3">
          <img src="input_file_0.png" className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white p-1 border-2 border-[#D994F8]" />
          <div>
            <h1 className="text-lg md:text-2xl font-black tracking-tighter text-[#D994F8] uppercase leading-none italic">DULCE BOCADO</h1>
            <p className="text-[10px] font-black text-white/50 uppercase mt-0.5">{sellerRole} • <span className="text-[#F6A9C5] tracking-widest italic">TOTAL: ${total}</span></p>
          </div>
        </div>
        <div className="flex gap-2">
          {sellerRole !== 'Cocinero' && (
            <button onClick={() => setActiveTab('menu')} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all ${activeTab === 'menu' ? 'bg-[#D994F8] text-[#2e0671]' : 'bg-white/10 text-white/40'}`}><MenuIcon size={20}/></button>
          )}
          <button onClick={() => setActiveTab('cook')} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center relative transition-all ${activeTab === 'cook' ? 'bg-[#F6A9C5] text-[#2e0671]' : 'bg-white/10 text-white/40'}`}>
            <ChefHat size={20}/>
            {pendingOrders.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black animate-pulse">{pendingOrders.length}</span>}
          </button>
          <button onClick={() => setSellerRole(null)} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-red-500/20 text-red-200 flex items-center justify-center"><X size={20}/></button>
        </div>
      </header>

      {activeTab === 'menu' && (
        <div className="bg-[#2e0671]/90 backdrop-blur-md border-b border-[#D994F8]/20 z-20">
          <div className="flex items-center justify-between px-4 py-2">
             <div className="flex items-center gap-2">
               <span className="text-[10px] font-black text-[#D994F8] uppercase tracking-widest italic">Antojo</span>
               {sellerRole === 'Jefe' && <span className="bg-[#F6A9C5] text-[#2e0671] text-[8px] px-2 py-0.5 rounded-full font-black animate-pulse">MODO CONTROL STOCK</span>}
             </div>
             <button onClick={() => setIsCategoryCollapsed(!isCategoryCollapsed)} className="md:hidden text-[#D994F8] p-1"><ChevronDown className={`transition-transform ${isCategoryCollapsed ? '' : 'rotate-180'}`} size={16}/></button>
          </div>
          <div className={`overflow-x-auto whitespace-nowrap px-4 pb-3 transition-all ${isCategoryCollapsed ? 'h-0 opacity-0 pointer-events-none' : 'h-auto opacity-100'}`}>
            <div className="flex gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => { setActiveCategory(cat); if (window.innerWidth < 768) setIsCategoryCollapsed(true); }}
                  className={`px-6 py-3 rounded-full text-[10px] font-black uppercase transition-all shadow-lg border-2 ${activeCategory === cat ? 'bg-[#D994F8] text-[#2e0671] border-white' : 'bg-white/5 text-white/50 border-transparent'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex overflow-hidden relative z-0">
        {activeTab === 'menu' && (
          <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6">
              {activeCategory === 'Frappes' ? (
                <div className="space-y-12 pb-24">
                  {frappeGroups.map(group => (
                    <div key={group}>
                      <h2 className="text-2xl font-black text-[#F6A9C5] uppercase italic tracking-tighter mb-6 flex items-center gap-3">
                        <Zap size={24} /> {group}
                      </h2>
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.values(productInventory).filter(p => p.category === 'Frappes' && p.frappeType === group).map(product => (
                          <ProductCard key={product.id} product={product} onClick={() => handleProductClick(product)} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : activeCategory === 'Crepas Especiales' ? (
                <div className="space-y-12 pb-24">
                  {crepeGroups.map(group => (
                    <div key={group}>
                      <h2 className="text-2xl font-black text-[#F6A9C5] uppercase italic tracking-tighter mb-6 flex items-center gap-3">
                        {/* Fix: IceCream icon is now imported and correctly used here */}
                        {group === 'Dulces Especiales' ? <IceCream size={24} /> : <UtensilsCrossed size={24} />} {group}
                      </h2>
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.values(productInventory).filter(p => p.category === 'Crepas Especiales' && p.crepeType === group).map(product => (
                          <ProductCard key={product.id} product={product} onClick={() => handleProductClick(product)} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
                  {Object.values(productInventory).filter(p => p.category === activeCategory).map(product => (
                    <ProductCard key={product.id} product={product} onClick={() => handleProductClick(product)} />
                  ))}
                </div>
              )}
            </div>
            <div className="hidden lg:flex w-96 flex-col bg-[#2e0671]/80 backdrop-blur-2xl border-l-4 border-[#D994F8]/20">
               <OrderSidebar currentOrder={currentOrder} customerName={customerName} total={total} updateQuantity={updateQuantity} removeItem={removeItem} onFinish={handleFinishOrder} onChangeName={() => setIsNameModalOpen(true)} />
            </div>
          </div>
        )}

        {activeTab === 'cook' && <CookView pendingOrders={pendingOrders} setPendingOrders={setPendingOrders} />}
      </main>

      {/* FOOTER MÓVIL */}
      {activeTab === 'menu' && sellerRole !== 'Cocinero' && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-[#6C4A8D] border-t-4 border-[#D994F8]/40 flex items-center justify-between z-30">
          <div className="flex flex-col">
             <span className="text-[8px] font-black text-[#B0D0F8] uppercase tracking-widest">A pagar</span>
             <span className="text-2xl font-black text-[#F6A9C5] tracking-tighter italic leading-none">${total}</span>
          </div>
          <button onClick={() => document.getElementById('mobile-drawer')?.classList.remove('translate-y-full')} className="bg-[#D994F8] text-[#2e0671] px-10 py-4 rounded-[1.5rem] font-black shadow-2xl active:scale-95 flex items-center gap-2 border-2 border-white uppercase text-xs">
            Pedido ({currentOrder.length})
          </button>
        </div>
      )}

      {/* MODAL RECOMENDACIÓN */}
      {recommendation && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 backdrop-blur-md bg-black/60">
           <div className="bg-[#6C4A8D] p-8 rounded-[3rem] border-4 border-[#F6A9C5] text-center max-w-sm shadow-2xl animate-in zoom-in duration-300">
              <AlertTriangle className="mx-auto text-[#F6A9C5] mb-4" size={48} />
              <h3 className="text-2xl font-black text-white uppercase italic mb-2">¡Sabor Agotado!</h3>
              <p className="text-xs text-[#B0D0F8] mb-8 font-bold">No te preocupes, ¡tenemos otro que te va a encantar!</p>
              <div className="bg-white/10 p-6 rounded-[2rem] border-2 border-white/5 mb-8">
                 <img src={recommendation.image} className="w-20 h-20 mx-auto object-contain mb-4" />
                 <h4 className="font-black text-white uppercase">{recommendation.name}</h4>
              </div>
              <button onClick={() => { handleProductClick(recommendation); setRecommendation(null); }} className="w-full bg-[#D994F8] text-[#2e0671] py-4 rounded-2xl font-black uppercase text-sm border-2 border-white shadow-xl mb-3">PEDIR RECOMENDACIÓN</button>
              <button onClick={() => setRecommendation(null)} className="text-[10px] font-black text-white/40 uppercase tracking-widest">ELEGIR OTRO</button>
           </div>
        </div>
      )}

      {/* MODAL FRAPPE */}
      {isFrappeModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 backdrop-blur-xl bg-black/40">
           <div className="bg-[#6C4A8D] w-full max-w-md p-10 rounded-[4.5rem] border-8 border-[#D994F8]/30 shadow-2xl relative">
              <h3 className="text-3xl font-black mb-10 text-center text-[#D994F8] uppercase tracking-tighter italic leading-none">{selectedProduct.name}</h3>
              
              <div className="mb-8">
                 <p className="text-[10px] font-black text-[#B0D0F8] mb-4 uppercase tracking-[0.3em] text-center opacity-40">Elige Tamaño</p>
                 <div className="grid grid-cols-2 gap-4">
                    {['Mediano', 'Grande'].map(s => {
                      const oz = s === 'Grande' ? '16 oz' : '14 oz';
                      const out = selectedProduct.outOfStockSizes?.includes(s);
                      return (
                        <button key={s} disabled={out && sellerRole !== 'Jefe'} onClick={() => sellerRole === 'Jefe' ? toggleSizeStock(selectedProduct.id, s) : setFrappeSize(s as any)} className={`py-6 rounded-3xl font-black transition-all border-4 text-xs flex flex-col items-center justify-center gap-1 ${out ? 'opacity-40 grayscale scale-95 border-red-500/50' : frappeSize === s ? 'bg-[#D994F8] text-[#2e0671] border-white' : 'bg-black/20 text-white/40 border-white/5'}`}>
                          <span className="uppercase">{s}</span>
                          <span className="text-[8px] opacity-60 font-bold">{oz}</span>
                          {out && <span className="text-[8px] text-red-500 font-black">AGOTADO</span>}
                        </button>
                      );
                    })}
                 </div>
              </div>

              <div className="mb-10">
                 <p className="text-[10px] font-black text-[#B0D0F8] mb-4 uppercase tracking-[0.3em] text-center opacity-40">Elige Leche</p>
                 <div className="grid grid-cols-2 gap-4">
                    {['Entera', 'Deslactosada'].map(m => {
                      const out = selectedProduct.outOfStockMilks?.includes(m);
                      return (
                        <button key={m} disabled={out && sellerRole !== 'Jefe'} onClick={() => sellerRole === 'Jefe' ? toggleMilkStock(selectedProduct.id, m) : setFrappeMilk(m as any)} className={`py-5 rounded-3xl font-black transition-all border-4 text-[10px] uppercase ${out ? 'opacity-40 grayscale scale-95 border-red-500/50' : frappeMilk === m ? 'bg-[#F6A9C5] text-[#2e0671] border-white' : 'bg-black/20 text-white/40 border-white/5'}`}>
                          {m}
                          {out && <div className="text-[8px] text-red-500">AGOTADO</div>}
                        </button>
                      );
                    })}
                 </div>
              </div>

              <button onClick={() => (frappeSize && frappeMilk) ? addFrappeToOrder() : null} className="w-full bg-[#D994F8] text-[#2e0671] py-6 rounded-[2rem] font-black text-2xl border-4 border-white shadow-2xl uppercase tracking-tighter active:scale-95 transition-all">CONFIRMAR</button>
              <button onClick={() => setIsFrappeModalOpen(false)} className="w-full mt-4 text-[10px] font-black text-white/30 uppercase">CANCELAR</button>
           </div>
        </div>
      )}

      {/* Modal de Personalización Crepa */}
      {isCrepeModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 backdrop-blur-xl bg-black/40">
           <div className="bg-[#6C4A8D] w-full max-w-2xl p-6 md:p-10 rounded-[3rem] md:rounded-[4.5rem] border-8 border-[#D994F8]/30 shadow-2xl relative flex flex-col max-h-[90vh]">
              <h3 className="text-2xl md:text-3xl font-black mb-6 text-center text-[#D994F8] uppercase tracking-tighter italic leading-none">{selectedProduct.name}</h3>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar mb-6 pr-2">
                 <p className="text-[10px] font-black text-[#B0D0F8] mb-4 uppercase tracking-[0.3em] text-center opacity-40">Elige Ingredientes</p>
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {INGREDIENTS.map(ing => (
                      <button 
                        key={ing.name} 
                        onClick={() => toggleIngredient(ing.name)}
                        className={`p-3 rounded-2xl font-black text-[10px] uppercase transition-all border-2 ${selectedIngredients.includes(ing.name) ? 'bg-[#F6A9C5] text-[#2e0671] border-white' : 'bg-black/20 text-white/40 border-white/5'}`}
                      >
                        {ing.name}
                      </button>
                    ))}
                 </div>
              </div>

              <div className="pt-4 border-t-4 border-white/5">
                <button onClick={addCrepeToOrder} className="w-full bg-[#D994F8] text-[#2e0671] py-5 rounded-[2rem] font-black text-xl border-4 border-white shadow-2xl uppercase tracking-tighter active:scale-95 transition-all">AGREGAR AL PEDIDO</button>
                <button onClick={() => setIsCrepeModalOpen(false)} className="w-full mt-4 text-[10px] font-black text-white/30 uppercase text-center">CANCELAR</button>
              </div>
           </div>
        </div>
      )}

      {/* MÓVIL DRAWER PEDIDO */}
      <div id="mobile-drawer" className="lg:hidden fixed inset-0 z-[60] transform translate-y-full transition-transform duration-300">
        <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => document.getElementById('mobile-drawer')?.classList.add('translate-y-full')}></div>
        <div className="absolute bottom-0 left-0 right-0 h-[85vh] bg-[#6C4A8D] rounded-t-[3.5rem] border-t-4 border-[#D994F8]/40 flex flex-col shadow-2xl overflow-hidden">
           <OrderSidebar currentOrder={currentOrder} customerName={customerName} total={total} updateQuantity={updateQuantity} removeItem={removeItem} onFinish={() => { handleFinishOrder(); document.getElementById('mobile-drawer')?.classList.add('translate-y-full'); }} onChangeName={() => setIsNameModalOpen(true)} />
        </div>
      </div>

      {/* NOMBRE MODAL */}
      {isNameModalOpen && sellerRole && sellerRole !== 'Cocinero' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#2e0671]/98 backdrop-blur-3xl">
          <div className="bg-[#6C4A8D] w-full max-w-md p-10 rounded-[4rem] border-8 border-[#D994F8]/30 shadow-2xl text-center">
             <h3 className="text-3xl font-black mb-8 text-[#D994F8] uppercase tracking-tighter italic leading-none">¿Quién Ordena?</h3>
             <input autoFocus type="text" placeholder="Nombre..." value={customerName} onChange={(e) => setCustomerName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setIsNameModalOpen(false)} className="w-full bg-black/30 border-4 border-white/5 rounded-[2.5rem] py-6 px-10 text-white placeholder:text-white/20 text-xl font-black outline-none transition-all uppercase mb-8 shadow-inner" />
             <div className="grid grid-cols-2 gap-3 mb-10">
                {QUICK_NAMES.map(n => <button key={n} onClick={() => { setCustomerName(n); setIsNameModalOpen(false); }} className="bg-white/5 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest">{n}</button>)}
             </div>
             <button onClick={() => setIsNameModalOpen(false)} className="w-full bg-[#D994F8] text-[#2e0671] py-6 rounded-[2rem] font-black text-2xl border-4 border-white shadow-2xl active:scale-95 transition-all uppercase italic">¡COMENZAR!</button>
          </div>
        </div>
      )}

      {/* CONFIRMACIÓN VENTA */}
      {showConfirmation && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[150] bg-[#D994F8] text-[#2e0671] px-10 py-5 rounded-[2rem] shadow-2xl flex items-center gap-4 font-black animate-in fade-in slide-in-from-top-10 duration-500 border-4 border-white">
          <CheckCircle2 size={32} /> <span className="text-xl uppercase tracking-tighter italic">ORDEN ENVIADA A COCINA</span>
        </div>
      )}
    </div>
  );
};

const ProductCard: React.FC<{ product: Product, onClick: () => void }> = ({ product, onClick }) => {
  return (
    <button onClick={onClick} className={`bg-[#6C4A8D]/40 backdrop-blur-md rounded-[2.5rem] overflow-hidden flex flex-col group shadow-xl border-2 transition-all hover:scale-[1.03] relative h-full ${product.outOfStock ? 'opacity-40 grayscale border-red-500' : 'border-white/5'}`}>
      <div className="relative h-28 md:h-40 bg-white/5 flex items-center justify-center p-2">
        <img src={product.image} alt={product.name} className="max-w-full max-h-full object-contain" />
        <div className="absolute top-2 right-2 bg-[#F6A9C5] text-[#2e0671] px-3 py-1 rounded-full text-[10px] font-black shadow-md border border-white">
          ${product.price || product.prices?.grande}
        </div>
        {product.outOfStock && <div className="absolute inset-0 flex items-center justify-center bg-black/60"><span className="text-white font-black uppercase text-[10px] rotate-[-15deg] border-2 border-white px-2 py-0.5">Agotado</span></div>}
      </div>
      <div className="p-4 flex flex-col flex-1 text-left">
        <h3 className="text-[11px] md:text-[13px] font-black uppercase tracking-tighter text-white mb-1 leading-none">{product.name}</h3>
        <p className="text-[8px] md:text-[9px] text-[#B0D0F8] opacity-60 italic leading-tight mt-1 line-clamp-2">{product.description || 'Dulce Bocado'}</p>
        {product.frappeType && <span className="text-[7px] font-black text-[#D994F8] uppercase tracking-[0.2em] mt-auto pt-2">{product.frappeType}</span>}
      </div>
    </button>
  );
};

const CookView: React.FC<{ pendingOrders: Order[], setPendingOrders: any }> = ({ pendingOrders, setPendingOrders }) => (
  <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-[#2e0671]/40">
    <h2 className="text-3xl font-black mb-8 flex items-center gap-4 uppercase italic text-[#F6A9C5]"><ChefHat size={40} /> COCINA</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {pendingOrders.map(order => (
        <div key={order.id} className="bg-[#6C4A8D] rounded-[3.5rem] shadow-2xl border-4 border-[#D994F8]/20 flex flex-col overflow-hidden">
          <div className="bg-[#D994F8] p-6 flex justify-between items-center">
            <h4 className="text-2xl font-black text-[#2e0671] uppercase truncate leading-none italic">{order.customerName}</h4>
            <span className="font-black text-[10px] text-[#2e0671]">{order.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
          </div>
          <div className="p-6 space-y-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="bg-black/20 p-4 rounded-[2rem] border-2 border-white/5">
                <span className="text-lg font-black text-white uppercase tracking-tighter">{item.quantity}x {item.name}</span>
                {item.customizations?.ingredients && (
                  <div className="mt-2 bg-white/5 p-2 rounded-xl">
                    <p className="text-[9px] font-black text-[#B0D0F8] uppercase mb-1">Nota:</p>
                    <p className="text-[11px] font-bold text-white italic leading-tight">{item.customizations.ingredients.join(' • ')}</p>
                  </div>
                )}
                {item.customizations?.size && <span className="text-[9px] font-black text-[#D994F8] uppercase mt-1 block">TAMAÑO: {item.customizations.size}</span>}
              </div>
            ))}
          </div>
          <div className="p-6 bg-black/10 flex items-center justify-between border-t border-white/10">
             <span className="text-xl font-black text-[#F6A9C5] tracking-tighter">${order.total}</span>
             <button onClick={() => setPendingOrders((prev:any) => prev.filter((o:any) => o.id !== order.id))} className="bg-green-500 text-white px-8 py-4 rounded-[1.5rem] font-black text-xs border-2 border-white uppercase shadow-lg active:scale-95 transition-all">LISTO</button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const OrderSidebar: React.FC<{ currentOrder: OrderItem[], customerName: string, total: number, updateQuantity: any, removeItem: any, onFinish: any, onChangeName: any }> = ({ currentOrder, customerName, total, updateQuantity, removeItem, onFinish, onChangeName }) => {
  return (
    <div className="flex flex-col h-full bg-black/10">
      <div className="p-8 bg-[#6C4A8D] shadow-2xl border-b-4 border-[#D994F8]/40">
        <div className="flex justify-between items-center mb-6">
           <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Mi Pedido</h2>
           <button onClick={onChangeName} className="bg-[#D994F8] text-[#2e0671] px-4 py-2 rounded-full font-black text-[10px] border-2 border-white uppercase hover:bg-white transition-all">Editar</button>
        </div>
        <div className="bg-black/40 p-5 rounded-[2rem] border-2 border-white/10 flex items-center gap-4">
           <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
           <span className="text-xl font-black uppercase tracking-tighter truncate leading-none italic">{customerName || 'SIN NOMBRE'}</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        {currentOrder.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/10 space-y-6">
             <ShoppingBag size={100} strokeWidth={1} />
             <p className="text-xl font-black uppercase tracking-widest italic opacity-20">EL CARRITO ESTÁ VACÍO</p>
          </div>
        ) : (
          currentOrder.map((item, index) => (
            <div key={index} className="bg-[#6C4A8D] p-6 rounded-[3rem] border-4 border-[#D994F8]/30 relative shadow-xl">
               <button onClick={() => removeItem(index)} className="absolute -top-3 -right-3 bg-red-500 text-white w-10 h-10 rounded-full border-4 border-white shadow-xl flex items-center justify-center"><Trash2 size={16}/></button>
               <h4 className="text-lg font-black text-white uppercase tracking-tighter leading-none mb-3 pr-6">{item.name}</h4>
               {item.customizations?.ingredients && <p className="text-[10px] font-bold text-[#B0D0F8] mb-4 bg-black/20 p-2 rounded-xl italic leading-tight">{item.customizations.ingredients.join(' • ')}</p>}
               <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-4 bg-black/30 p-2 rounded-2xl border-2 border-white/5">
                    <button onClick={() => updateQuantity(index, -1)} className="hover:bg-white/10 p-2 rounded-lg transition-all text-white"><Minus size={16}/></button>
                    <span className="text-xl font-black w-6 text-center tabular-nums text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(index, 1)} className="hover:bg-white/10 p-2 rounded-lg transition-all text-white"><Plus size={16}/></button>
                  </div>
                  <span className="text-2xl font-black text-[#F6A9C5] tracking-tighter italic">${item.price * item.quantity}</span>
               </div>
            </div>
          ))
        )}
      </div>
      <div className="p-10 bg-[#6C4A8D] rounded-t-[4rem] border-t-8 border-[#D994F8]/40 shadow-[0_-20px_60px_rgba(0,0,0,0.5)] space-y-8">
        <div className="flex justify-between items-end">
           <div className="flex flex-col">
              <span className="text-[#B0D0F8] text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Total a Pagar</span>
              <span className="text-6xl font-black text-[#D994F8] tracking-tighter drop-shadow-lg leading-none italic">${total}</span>
           </div>
           <span className="text-white/40 text-[10px] font-black uppercase">{currentOrder.length} Items</span>
        </div>
        <button disabled={currentOrder.length === 0} onClick={onFinish} className="w-full bg-[#F6A9C5] text-[#2e0671] py-8 rounded-[2.5rem] font-black text-4xl border-8 border-white shadow-2xl active:scale-95 transition-all uppercase tracking-tighter italic">COBRAR</button>
      </div>
    </div>
  );
};

export default App;
