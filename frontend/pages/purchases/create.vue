<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2">
      <NuxtLink to="/purchases" class="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
        <i class="pi pi-arrow-left"></i>
      </NuxtLink>
      <h3 class="text-xl font-bold font-display text-slate-800">Pembelian Stok Baru (Restock)</h3>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Form Input PO -->
      <div class="lg:col-span-2 space-y-6">
        <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
          <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] p-6 shadow-sm space-y-4">
            <h4 class="font-bold text-slate-800 font-display text-md mb-2">Item Pembelian</h4>
            
            <!-- Add Item Row -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div class="md:col-span-1">
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Pilih Produk</label>
                <select 
                  v-model="newItem.productId"
                  @change="handleProductChange"
                  class="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-600"
                >
                  <option value="" disabled>Pilih Produk</option>
                  <option v-for="prod in products" :key="prod.id" :value="prod.id">{{ prod.name }} (SKU: {{ prod.sku }})</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Harga Beli Baru (Rp)</label>
                <input v-model.number="newItem.unitPrice" type="number" placeholder="0" class="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none" />
              </div>
              <div class="flex items-center gap-2">
                <div class="flex-1">
                  <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Jumlah Qty</label>
                  <input v-model.number="newItem.quantity" type="number" placeholder="1" class="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none" />
                </div>
                <button type="button" @click="addItemToPO" class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-bold text-xs font-display shrink-0 mt-4 shadow-md shadow-emerald-100">
                  Tambah
                </button>
              </div>
            </div>

            <!-- List added items -->
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm border-collapse">
                <thead>
                  <tr class="border-b border-slate-100 text-slate-400 font-display font-semibold text-xs uppercase">
                    <th class="pb-3">Produk</th>
                    <th class="pb-3 text-right">Harga Beli</th>
                    <th class="pb-3 text-center">Jumlah</th>
                    <th class="pb-3 text-right">Subtotal</th>
                    <th class="pb-3 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50 text-slate-600">
                  <tr v-for="(item, index) in poItems" :key="index">
                    <td class="py-3 font-semibold text-slate-800">{{ item.name }}</td>
                    <td class="py-3 text-right">Rp {{ item.unitPrice.toLocaleString('id-ID') }}</td>
                    <td class="py-3 text-center">{{ item.quantity }} {{ item.unit }}</td>
                    <td class="py-3 text-right font-bold text-slate-700">Rp {{ (item.unitPrice * item.quantity).toLocaleString('id-ID') }}</td>
                    <td class="py-3 text-center">
                      <button @click="removeItem(index)" class="text-rose-500 hover:text-rose-600"><i class="pi pi-times-circle"></i></button>
                    </td>
                  </tr>
                  <tr v-if="poItems.length === 0">
                    <td colspan="5" class="py-6 text-center text-slate-400">Belum ada produk yang ditambahkan</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Supplier & Summary -->
      <div class="space-y-6">
        <div class="bezel-outer bg-slate-100/50 p-1.5 rounded-3xl">
          <div class="bg-white border border-slate-100 rounded-[calc(2rem-0.5rem)] p-6 shadow-sm space-y-5">
            <h4 class="font-bold text-slate-800 font-display text-md border-b border-slate-50 pb-2">Informasi PO</h4>
            
            <!-- Supplier Select -->
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Pilih Supplier / Vendor</label>
              <select 
                v-model="supplierId"
                required
                class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-600"
              >
                <option value="" disabled>Pilih Supplier</option>
                <option v-for="sup in suppliers" :key="sup.id" :value="sup.id">{{ sup.name }}</option>
              </select>
            </div>

            <!-- Notes -->
            <div>
              <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-display">Catatan</label>
              <textarea v-model="notes" rows="3" placeholder="Catatan pembelian (misal: pengiriman bertahap)..." class="input-premium py-2 text-xs resize-none"></textarea>
            </div>

            <!-- Summary -->
            <div class="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs">
              <div class="flex justify-between font-medium">
                <span class="text-slate-500">Jumlah Produk:</span>
                <span class="font-bold text-slate-800">{{ poItems.length }} Item</span>
              </div>
              <div class="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm">
                <span class="text-slate-800 font-display">Total Tagihan:</span>
                <span class="text-emerald-500 font-display">Rp {{ totalAmount.toLocaleString('id-ID') }}</span>
              </div>
            </div>

            <button 
              @click="submitPurchase"
              :disabled="isLoading || poItems.length === 0 || !supplierId"
              class="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none rounded-xl font-display font-bold text-white text-sm transition-all duration-300 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
            >
              <i v-if="isLoading" class="pi pi-spin pi-spinner text-sm"></i>
              <span>Simpan Pembelian</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import { useToast } from 'primevue/usetoast';

definePageMeta({
  middleware: ['role'],
  allowedRoles: ['ADMIN']
});

const api = useApi();
const toast = useToast();

// Page States
const products = ref<any[]>([]);
const suppliers = ref<any[]>([]);

// Purchase Order Form States
const supplierId = ref<string | number>('');
const notes = ref('');
const poItems = ref<any[]>([]);
const isLoading = ref(false);

const newItem = ref({
  productId: '',
  unitPrice: 0,
  quantity: 1,
  name: '',
  unit: 'pcs'
});

const handleProductChange = () => {
  const product = products.value.find((p) => p.id === newItem.value.productId);
  if (product) {
    newItem.value.unitPrice = Number(product.purchasePrice);
    newItem.value.name = product.name;
    newItem.value.unit = product.unit;
  }
};

const addItemToPO = () => {
  if (!newItem.value.productId || newItem.value.quantity <= 0 || newItem.value.unitPrice <= 0) {
    toast.add({
      severity: 'warn',
      summary: 'Data Kurang',
      detail: 'Pastikan produk, kuantitas, dan harga beli telah diisi dengan benar',
      life: 2000
    });
    return;
  }

  // Check if product already added
  const existing = poItems.value.find((item) => item.productId === newItem.value.productId);
  if (existing) {
    existing.quantity += newItem.value.quantity;
    existing.unitPrice = newItem.value.unitPrice; // Overwrite with new price
  } else {
    poItems.value.push({
      productId: newItem.value.productId,
      name: newItem.value.name,
      unitPrice: newItem.value.unitPrice,
      quantity: newItem.value.quantity,
      unit: newItem.value.unit
    });
  }

  // Reset new item selection
  newItem.value = {
    productId: '',
    unitPrice: 0,
    quantity: 1,
    name: '',
    unit: 'pcs'
  };
};

const removeItem = (index: number) => {
  poItems.value.splice(index, 1);
};

const totalAmount = computed(() => {
  return poItems.value.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
});

const fetchProducts = async () => {
  try {
    const res = await api.get('/products?limit=100');
    if (res.success) {
      products.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load products:', error);
  }
};

const fetchSuppliers = async () => {
  try {
    const res = await api.get('/suppliers?limit=100');
    if (res.success) {
      suppliers.value = res.data;
    }
  } catch (error) {
    console.error('Failed to load suppliers:', error);
  }
};

const submitPurchase = async () => {
  isLoading.value = true;
  try {
    const payload = {
      supplierId: supplierId.value,
      notes: notes.value,
      items: poItems.value.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      }))
    };

    const res = await api.post('/purchases', payload);
    if (res.success) {
      toast.add({
        severity: 'success',
        summary: 'Sukses',
        detail: 'Pembelian stok berhasil disimpan',
        life: 3000
      });
      navigateTo('/purchases');
    }
  } catch (error: any) {
    toast.add({
      severity: 'error',
      summary: 'Gagal',
      detail: error.message || 'Gagal menyimpan transaksi pembelian',
      life: 4000
    });
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchProducts();
  fetchSuppliers();
});
</script>
