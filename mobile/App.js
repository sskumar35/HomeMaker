import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, Linking, Alert } from 'react-native';
import axios from 'axios';

const Stack = createNativeStackNavigator();
const API = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000'; // Android emulator friendly

function ShopScreen({ navigation }){
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(()=>{ axios.get(API+'/products').then(r=>setItems(r.data)).catch(()=>setItems([])) },[]);

  const add = (p) => {
    const ex = cart.find(c=> c.id===p.id);
    if (ex) setCart(cart.map(c=> c.id===p.id ? { ...c, qty: c.qty+1 } : c));
    else setCart([...cart, { id:p.id, name:p.name, price:p.price, image:p.image, size:(p.sizes?.[0]||'M'), qty:1 }]);
  };

  return (
    <View style={{ flex:1, backgroundColor:'#f8fafc' }}>
      <View style={{ padding:16, backgroundColor:'#fff', flexDirection:'row', justifyContent:'space-between' }}>
        <Text style={{ fontSize:20, fontWeight:'700' }}>Ladies Kurtis</Text>
        <TouchableOpacity onPress={()=>navigation.navigate('Cart', { cart })}>
          <Text>Cart ({cart.reduce((s,c)=>s+c.qty,0)})</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={item=>item.id}
        contentContainerStyle={{ padding:12 }}
        numColumns={2}
        renderItem={({item}) => (
          <View style={{ backgroundColor:'#fff', borderRadius:16, padding:8, margin:8, flex:1 }}>
            <Image source={{uri:item.image}} style={{ width:'100%', aspectRatio:4/5, borderRadius:12 }} />
            <Text style={{ marginTop:8, fontWeight:'600' }}>{item.name}</Text>
            <Text style={{ color:'#64748b' }}>₹{item.price}</Text>
            <TouchableOpacity onPress={()=>add(item)} style={{ backgroundColor:'#000', padding:10, borderRadius:12, marginTop:8 }}>
              <Text style={{ color:'#fff', textAlign:'center' }}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

function CartScreen({ route, navigation }){
  const [cart, setCart] = useState(route.params?.cart || []);
  const total = cart.reduce((s,c)=> s + c.price*c.qty, 0);

  const inc = (i)=> setCart(cart.map((c,idx)=> idx===i ? { ...c, qty:c.qty+1 } : c));
  const dec = (i)=> setCart(cart.map((c,idx)=> idx===i ? { ...c, qty: Math.max(1,c.qty-1) } : c));

  return (
    <View style={{ flex:1, backgroundColor:'#f8fafc' }}>
      <View style={{ padding:16, backgroundColor:'#fff', flexDirection:'row', justifyContent:'space-between' }}>
        <TouchableOpacity onPress={()=>navigation.goBack()}><Text>‹ Back</Text></TouchableOpacity>
        <Text style={{ fontSize:20, fontWeight:'700' }}>Your Cart</Text>
        <View style={{ width:40 }}/>
      </View>
      <FlatList
        data={cart}
        keyExtractor={(_,i)=>String(i)}
        contentContainerStyle={{ padding:12 }}
        renderItem={({item,index}) => (
          <View style={{ backgroundColor:'#fff', borderRadius:16, padding:8, marginVertical:6, flexDirection:'row', alignItems:'center' }}>
            <Image source={{uri:item.image}} style={{ width:70, height:90, borderRadius:12 }} />
            <View style={{ flex:1, marginLeft:12 }}>
              <Text style={{ fontWeight:'600' }}>{item.name}</Text>
              <Text>Size: {item.size}</Text>
              <Text>₹{item.price}</Text>
            </View>
            <View style={{ flexDirection:'row', alignItems:'center' }}>
              <TouchableOpacity onPress={()=>dec(index)} style={{ borderWidth:1, paddingHorizontal:8, paddingVertical:4, borderRadius:8, marginRight:8 }}><Text>-</Text></TouchableOpacity>
              <Text>{item.qty}</Text>
              <TouchableOpacity onPress={()=>inc(index)} style={{ borderWidth:1, paddingHorizontal:8, paddingVertical:4, borderRadius:8, marginLeft:8 }}><Text>+</Text></TouchableOpacity>
            </View>
          </View>
        )}
        ListFooterComponent={()=>(
          <View style={{ padding:12 }}>
            <Text style={{ fontSize:18, fontWeight:'700' }}>Total: ₹{total}</Text>
            <TouchableOpacity onPress={()=>navigation.navigate('Checkout', { cart })} style={{ backgroundColor:'#000', padding:12, borderRadius:12, marginTop:8 }}>
              <Text style={{ color:'#fff', textAlign:'center' }}>Checkout</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

function CheckoutScreen({ route, navigation }){
  const cart = route.params?.cart || [];
  const [addr, setAddr] = useState({ name:'', phone:'', line1:'', city:'', pincode:'' });
  const [mode, setMode] = useState('COD');
  const total = cart.reduce((s,c)=> s + c.price*c.qty, 0);

  const placeOrder = async () => {
    try {
      const res = await axios.post(API + '/checkout', { items: cart, address: addr, paymentMode: mode });
      const order = res.data.order;
      const itemsText = order.items.map(i => `${i.name} x${i.qty}`).join(', ');
      const msg = `Order *${order.orderId}*%0AName: ${addr.name}%0APhone: ${addr.phone}%0AAddress: ${addr.line1}, ${addr.city} - ${addr.pincode}%0AItems: ${itemsText}%0ATotal: ₹${order.total}%0APayment: ${mode}`;
      const wa = `https://wa.me/?text=${msg}`;
      await Linking.openURL(wa);
      navigation.replace('Success', { orderId: order.orderId, total: order.total });
    } catch (e) {
      Alert.alert('Error', 'Could not place order.');
    }
  };

  return (
    <View style={{ flex:1, backgroundColor:'#f8fafc' }}>
      <View style={{ padding:16, backgroundColor:'#fff', flexDirection:'row', justifyContent:'space-between' }}>
        <TouchableOpacity onPress={()=>navigation.goBack()}><Text>‹ Back</Text></TouchableOpacity>
        <Text style={{ fontSize:20, fontWeight:'700' }}>Checkout</Text>
        <View style={{ width:40 }}/>
      </View>
      <View style={{ padding:16 }}>
        {['Full Name','Phone','Address Line','City','Pincode'].map((ph, idx)=> (
          <TextInput key={idx} placeholder={ph} onChangeText={(t)=>{
            const keys=['name','phone','line1','city','pincode'];
            setAddr({...addr, [keys[idx]]: t});
          }} style={{ backgroundColor:'#fff', borderRadius:12, padding:12, marginVertical:6, borderWidth:1, borderColor:'#e5e7eb' }} />
        ))}
        <View style={{ flexDirection:'row', gap:16, marginTop:8 }}>
          <TouchableOpacity onPress={()=>setMode('COD')} style={{ borderWidth:1, borderRadius:10, padding:10, backgroundColor: mode==='COD' ? '#000' : '#fff' }}>
            <Text style={{ color: mode==='COD' ? '#fff' : '#000' }}>Cash on Delivery</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={()=>setMode('ONLINE')} style={{ borderWidth:1, borderRadius:10, padding:10, backgroundColor: mode==='ONLINE' ? '#000' : '#fff' }}>
            <Text style={{ color: mode==='ONLINE' ? '#fff' : '#000' }}>Online (test)</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={placeOrder} style={{ backgroundColor:'#000', padding:14, borderRadius:12, marginTop:12 }}>
          <Text style={{ color:'#fff', textAlign:'center' }}>Place Order • ₹{total}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function SuccessScreen({ route }){
  const { orderId, total } = route.params || {};
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}>
      <Text style={{ fontSize:22, fontWeight:'700' }}>Thank you! 🎉</Text>
      <Text style={{ marginTop:8 }}>Order {orderId} placed.</Text>
      <Text>Total: ₹{total}</Text>
    </View>
  );
}

export default function App(){
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown:false }}>
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="Success" component={SuccessScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
