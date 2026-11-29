import React, { useState } from "react";
import toast from "react-hot-toast";
import { sendContactMessage } from "@/apis/contact";
import Layout from "../../components/commons/layout/Layout";
import { FaChevronRight } from "react-icons/fa6";
import { IoMdMail } from "react-icons/io";
import { BsTelephoneFill } from "react-icons/bs";
import { RiMapPin2Fill } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {motion} from 'framer-motion'
const ContactPage = () => {
	const { t } = useTranslation("pages");
	const navigate = useNavigate();
	const emptyForm = { fullName: "", email: "", phoneNumber: "", content: "" };
	const [form, setForm] = useState(emptyForm);
	const [sending, setSending] = useState(false);

	const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (sending) return;
		if (!/^(\+84|0)\d{9,10}$/.test(form.phoneNumber.trim())) {
			toast.error(t("contact.form.invalidPhone"));
			return;
		}
		setSending(true);
		try {
			await sendContactMessage(form);
			toast.success(t("contact.form.sent"));
			setForm(emptyForm);
		} catch (error) {
			toast.error(error.message);
		} finally {
			setSending(false);
		}
	};
	return (
		<Layout>
			<motion.div
				initial={{ opacity: 0, x:-20 }}
				animate={{ opacity: 1, x: 0 }}
				transition={{duration:0.5}}
				className=" pt-[20px] flex justify-center items-center ">
				<div className="container w-[84%]">
					<div>
						<div className="flex items-center gap-3 mb-10">
							<span
								onClick={() => navigate("/")}
								className="cursor-pointer hover:text-[#ff6347] duration-200"
							>
								{t("layout:menu.home")}
							</span>
							<FaChevronRight
								size={12}
								className="inline-block"
							/>
							<p className="font-bold text-[#ff6347]">{t("layout:menu.contact")}</p>
						</div>
						<div className="block-title text-center mb-10">
							<h2 className="text-3xl font-semibold leading-loose">
								{t("contact.title")}
							</h2>
							<p className="text-gray-400">
								{t("contact.subtitle")}
							</p>
						</div>
						<div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
							<div className=" h-[200px] flex justify-center items-center rounded-2xl bg-gray-100">
								<div className="block-time text-center flex justify-center items-center flex-col gap-2">
									<div>
										<RiMapPin2Fill
											color="#FF6347"
											size={60}
											className="inline-block"
										/>
									</div>
									<h3 className="font-bold ">{t("contact.address")}</h3>
									<span className="text-gray-500">
										{"266 Đội Cấn, Ba Đình, Hà Nội" /* i18n-ignore */}
									</span>
								</div>
							</div>
							<div className=" h-[200px] flex justify-center items-center rounded-2xl bg-gray-100">
								<div className="block-time text-center flex justify-center items-center flex-col gap-2">
									<div>
										<IoMdMail
											color="#FF6347"
											size={60}
											className="inline-block"
										/>
									</div>
									<h3 className="font-bold ">Email</h3>
									<span className="text-gray-500">
										support@creat.com
									</span>
								</div>
							</div>
							<div className=" h-[200px] flex justify-center items-center rounded-2xl bg-gray-100">
								<div className="block-time text-center flex justify-center items-center flex-col gap-2">
									<div>
										<BsTelephoneFill
											color="#ff6347"
											size={60}
											className="inline-block"
										/>
									</div>
									<h3 className="font-bold ">Hotline</h3>
									<span className="text-gray-500">
										+84 123 456 789
									</span>
								</div>
							</div>
						</div>

						<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
							{/* Google Map */}
							<div>
								<iframe
									src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3723.9168302083826!2d105.81122397484918!3d21.036013580615144!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab128b832837%3A0x277dc2c7fae28e1!2zMjY2IFAuIMSQ4buZaSBD4bqlbiwgTGnhu4V1IEdpYWksIEJhIMSQw6xuaCwgSMOgIE7hu5lpLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1744481168247!5m2!1svi!2s"
									width="100%"
									height="100%"
									className="rounded-md border border-gray-300 min-h-[300px]"
									allowFullScreen=""
									loading="lazy"
									referrerPolicy="no-referrer-when-downgrade"
								></iframe>
							</div>

							<form className="space-y-4" onSubmit={handleSubmit}>
								<input
									type="text"
									required
									maxLength={100}
									value={form.fullName}
									onChange={update("fullName")}
									aria-label={t("contact.form.fullName")}
									placeholder={t("contact.form.fullName")}
									className="w-full bg-gray-50 border border-gray-300 px-4 py-3 rounded-md focus:ring-0 focus:outline-none placeholder-gray-400"
								/>
								<input
									type="email"
									required
									maxLength={100}
									value={form.email}
									onChange={update("email")}
									aria-label="Email"
									placeholder="Email"
									className="w-full bg-gray-50 border border-gray-300 px-4 py-3 rounded-md focus:ring-0 focus:outline-none placeholder-gray-400"
								/>
								<input
									type="tel"
									required
									value={form.phoneNumber}
									onChange={update("phoneNumber")}
									aria-label={t("contact.form.phone")}
									placeholder={t("contact.form.phone")}
									className="w-full bg-gray-50 border border-gray-300 px-4 py-3 rounded-md focus:ring-0 focus:outline-none placeholder-gray-400"
								/>
								<textarea
									rows={6}
									required
									maxLength={2000}
									value={form.content}
									onChange={update("content")}
									aria-label={t("contact.form.content")}
									placeholder={t("contact.form.content")}
									className="w-full bg-gray-50 border border-gray-300 px-4 py-3 rounded-md focus:ring-0 focus:outline-none placeholder-gray-400"
								></textarea>
								<div>
									<button type="submit" disabled={sending} className="disabled:opacity-60 disabled:cursor-not-allowed px-6 py-3 cursor-pointer text-white bg-[#FF6347] rounded-md hover:bg-white hover:text-[#FF6347] hover:border-[#ff6347] border border-transparent hover:border duration-200">
										{sending ? t("contact.form.sending") : t("contact.form.submit")}
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			</motion.div>
		</Layout>
	);
};

export default ContactPage;
