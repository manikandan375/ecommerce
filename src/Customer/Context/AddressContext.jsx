import React, { createContext, useState, useContext } from 'react';

const AddressContext = createContext();

export const useAddress = () => {
    return useContext(AddressContext);
};

export const AddressProvider = ({ children }) => {
    const [addresses, setAddresses] = useState([]);
    const [confirmedAddress, setConfirmedAddress] = useState(null);

    const addAddress = (address) => {
        setAddresses([...addresses, address]);
    };

    const updateAddress = (id, updatedAddress) => {
        setAddresses(addresses.map(address => address.id === id ? updatedAddress : address));
    };

    const deleteAddress = (id) => {
        setAddresses(addresses.filter(address => address.id !== id));
    };

    return (
        <AddressContext.Provider value={{ addresses, addAddress, updateAddress, deleteAddress, confirmedAddress, setConfirmedAddress }}>
            {children}
        </AddressContext.Provider>
    );
};