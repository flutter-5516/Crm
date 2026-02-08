import React, { useEffect, useState } from "react";
import { TrendingUp, Users, ShoppingCart, IndianRupee } from "lucide-react";
import { useCustomer } from "../context/CustomerContext";
import { useInvoice } from "../context/InvoiceContext";

const Dashboard = () => {
  const { customers, getCustomers } = useCustomer();
  const { invoices, getInvoices } = useInvoice();
  const [stats, setStats] = useState([
    {
      title: "Total Revenue",
      value: "₹0",
      change: "+0%",
      icon: IndianRupee,
      color: "bg-blue-500",
    },
    {
      title: "Customers",
      value: "0",
      change: "+0%",
      icon: Users,
      color: "bg-green-500",
    },
    {
      title: "Orders",
      value: "0",
      change: "+0%",
      icon: ShoppingCart,
      color: "bg-purple-500",
    },
    {
      title: "Growth",
      value: "0%",
      change: "+0%",
      icon: TrendingUp,
      color: "bg-orange-500",
    },
  ]);

  useEffect(() => {
    getCustomers();
    getInvoices();
  }, []);

  useEffect(() => {
    if (customers.length > 0 || invoices.length > 0) {
      const totalRevenue = invoices.reduce(
        (sum, inv) => sum + (inv.totalAmount || 0),
        0,
      );
      const paidInvoices = invoices.filter(
        (inv) => inv.paymentStatus === "paid",
      );
      const paidRevenue = paidInvoices.reduce(
        (sum, inv) => sum + (inv.totalAmount || 0),
        0,
      );

      setStats([
        {
          title: "Total Revenue",
          value: `₹${paidRevenue.toLocaleString()}`,
          change: `${invoices.length} invoices`,
          icon: IndianRupee,
          color: "bg-blue-500",
        },
        {
          title: "Customers",
          value: customers.length.toString(),
          change: "Active",
          icon: Users,
          color: "bg-green-500",
        },
        {
          title: "Orders",
          value: invoices.length.toString(),
          change: `${paidInvoices.length} paid`,
          icon: ShoppingCart,
          color: "bg-purple-500",
        },
        {
          title: "Pending",
          value: `₹${(totalRevenue - paidRevenue).toLocaleString()}`,
          change: `${invoices.length - paidInvoices.length} unpaid`,
          icon: TrendingUp,
          color: "bg-orange-500",
        },
      ]);
    }
  }, [customers, invoices]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        Dashboard
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-gray-950 p-6 rounded-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-800 hover:shadow-md dark:hover:border-cyan-500/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-mono">
                  {stat.title}
                </p>
                <h3 className="text-2xl font-bold mt-2 text-gray-900 dark:text-gray-100 font-mono">
                  {stat.value}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-mono">
                  {stat.change}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg dark:glow-cyan`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
