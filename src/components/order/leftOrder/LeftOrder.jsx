/* eslint-disable */
import React, { useEffect, useState } from "react";
import { MdAddCircleOutline } from "react-icons/md";
import cod from "@/assets/images/cod.png";
import momo from "@/assets/images/momo.png";
import vnpay from "@/assets/images/vnpay.png";
import momoIcon from "@/assets/images/momoIcon.png";
import vnpayIcon from "@/assets/images/vnpayIcon.png";
import { FaPencilAlt } from "react-icons/fa";
import { ImBin } from "react-icons/im";
import "./LeftOrder.scss";
import { getAddresses } from "@/apis/user";
import { useTranslation } from "react-i18next";

const LeftOrder = ({
  setIsShowAddAddress,
  isShowAddAddress,
  setEditAddress,
  setDeleteAddressData,  // Rename prop để match parent
  isShowEditAddress,
  isShowDeleteAddress,  // Giữ nguyên (state.isShowDeleteAddress)
  orderInformation,
  setOrderInformation,
}) => {
  const { t } = useTranslation("order");
  const [addresses, setAddresses] = useState([]);
  const [addressOrder, setAddressOrder] = useState([]);
  const fullName = localStorage.getItem("fullName");

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await getAddresses();
        const fetchedAddresses = response.data || [];
        setAddresses(fetchedAddresses);
        if (fetchedAddresses.length > 0) {
          const defaultAddress = fetchedAddresses.find(addr => addr.isDefault) || fetchedAddresses[0];
          handleAddressSelection(defaultAddress);
        }
      } catch (error) {
        console.error("Error fetching addresses:", error);
      }
    };
    fetchAddresses();
  }, [isShowAddAddress, isShowEditAddress, isShowDeleteAddress]);  // Refetch khi modal đóng (sau xóa/update)

  const handleAddressSelection = (address) => {
    setAddressOrder(address);
    setOrderInformation({
      ...orderInformation,
      addressId: address.id,
    });
  };

  const renderFullAddress = (address) => {
    const parts = [];
    if (address.houseNumber) parts.push(address.houseNumber);
    if (address.street) parts.push(address.street);
    if (address.ward) parts.push(address.ward);
    if (address.district) parts.push(address.district);
    if (address.city) parts.push(address.city);
    return parts.join(", ");
  };

  const renderDescription = (address) => {
    return address.description ? `${address.description}, ` : "";
  };

  return (
    <div className="leftOrder">
      <h1>{t("checkout.shippingAddress")}</h1>
      <div className="leftOrder__address">
        {addresses?.length > 0 ? (
          addresses?.map((address, index) => (
            <div key={address.id} className="leftOrder__address-item">
              <input
                type="radio"
                name="address"
                checked={addressOrder?.id === address?.id}
                onChange={() => handleAddressSelection(address)}
              />
              <div className="leftOrder__address-item-info group">
                <div>
                  <p className="leftOrder__address-item-info-name">
                    {fullName}
                  </p>
                  <p>{address?.phoneNumber}</p>
                  <p>
                    {renderDescription(address)}
                    {renderFullAddress(address)}
                  </p>
                  {address.isDefault && (
                    <span className="text-green-600 font-semibold"> ({t("address.defaultTag")})</span>
                  )}
                </div>
                <div className="items-center gap-2 hidden group-hover:flex">
                  <FaPencilAlt
                    className="text-blue-500 text-[20px] cursor-pointer"
                    onClick={(e) =>
                      setEditAddress({
                        id: address.id,
                        isShowUpdateAddress: true,
                      })
                    }
                  />
                  <ImBin
                    onClick={(e) =>
                      setDeleteAddressData({  // Fix: Dùng setter mới
                        id: address.id,
                        isShowDeleteAddress: true,
                      })
                    }
                    className="text-red-500 text-[20px] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="">
            <p>{t("address.empty")}</p>
          </div>
        )}
        <div
          className="leftOrder__address-addAddress"
          onClick={() => setIsShowAddAddress(true)}
        >
          <MdAddCircleOutline className="leftOrder__address-addAddress-icon" />
          <p>{t("address.addNew")}</p>
        </div>
      </div>
      <h1>{t("checkout.paymentMethod")}</h1>
      <div className="leftOrder__payment">
        <div className="leftOrder__payment-item">
          <input
            type="radio"
            name="payment"
            checked={orderInformation.paymentMethod === "COD"}
            onChange={() =>
              setOrderInformation({
                ...orderInformation,
                paymentMethod: "COD",
              })
            }
          />
          <div className="leftOrder__payment-item-info">
            <img src={cod} />
            <div className="leftOrder__payment-item-info-detail">
              <p className="title">{t("paymentMethod.cod")}</p>
              <div className="detailt-item">
                <p>
                  {addressOrder?.description && `${addressOrder?.description},`}{" "}
                  {renderFullAddress(addressOrder)}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="leftOrder__payment-item">
          <input
            type="radio"
            name="payment"
            checked={orderInformation.paymentMethod === "VN_PAY"}
            onChange={() =>
              setOrderInformation({
                ...orderInformation,
                paymentMethod: "VN_PAY",
              })
            }
          />
          <div className="leftOrder__payment-item-info">
            <img src={vnpay} />
            <div className="leftOrder__payment-item-info-detail">
              <p className="title">{t("paymentMethod.eWallet")}</p>
              <div className="detailt-item">
                <p>VN PAY</p>
                <img src={vnpayIcon} />
              </div>
            </div>
          </div>
        </div>
        <div className="leftOrder__payment-item">
          <input
            type="radio"
            name="payment"
            checked={orderInformation.paymentMethod === "MOMO"}
            onChange={() =>
              setOrderInformation({
                ...orderInformation,
                paymentMethod: "MOMO",
              })
            }
          />
          <div className="leftOrder__payment-item-info">
            <img src={momo} />
            <div className="leftOrder__payment-item-info-detail">
              <p className="title">{t("paymentMethod.eWallet")}</p>
              <div className="detailt-item">
                <p>Momo</p>
                <img src={momoIcon} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeftOrder;