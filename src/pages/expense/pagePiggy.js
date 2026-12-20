
import axios from 'axios';
import { useEffect, useMemo, useState, useCallback } from 'react';


import {
    Card,
    Button,
    Modal,
    Input,
    InputNumber,
    Select,
    Empty,
    Dropdown,
    DatePicker,
    message,
    Spin
} from 'antd';

import {
    WalletOutlined,
    DollarOutlined,
    FlagOutlined,
    RiseOutlined,
    PlusOutlined,
    MoreOutlined,
    EditOutlined,
    DeleteOutlined,
    ClockCircleOutlined,
    HistoryOutlined,
    ArrowDownOutlined,
    ArrowUpOutlined,
    CloseOutlined
} from '@ant-design/icons';

import dayjs from 'dayjs';

import PiggyBank from '../../components/PiggyBank/PiggyBank';

import './PiggyBanksPage.css';


const formatMoney = (value) =>
    Number(value || 0).toLocaleString('ru-RU');

const API_URL = `${process.env.REACT_APP_API_URL}/piggy`;

const PagePiggy = () => {

    const [banks, setBanks] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [historyFilter, setHistoryFilter] = useState('all');
    const [selectedBank, setSelectedBank] = useState('all');

    const [bankModalOpen, setBankModalOpen] = useState(false);
    const [transactionModalOpen, setTransactionModalOpen] = useState(false);

    const [editingBank, setEditingBank] = useState(null);
    const [transactionType, setTransactionType] = useState('deposit');
    const [transactionBank, setTransactionBank] = useState(null);

    const [bankForm, setBankForm] = useState({
        name: '',
        targetAmount: null,
        deadline: null
    });

    const [transactionForm, setTransactionForm] = useState({
        amount: null,
        comment: ''
    });

    const fetchBanks = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/`);
            setBanks(Array.isArray(res.data) ? res.data : res.data.piggyBanks || []);
        } catch (error) {
            message.error('Не удалось загрузить копилки');
            console.error(error);
        }
    }, []);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const fetchTransactions = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/transactions`);
            setTransactions(
                Array.isArray(res.data)
                    ? res.data
                    : res.data.transactions || []
            );
        } catch (error) {
            message.error('Не удалось загрузить историю операций');
            console.error(error);
        }
    }, []);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);

            try {
                await Promise.all([
                    fetchBanks(),
                    fetchTransactions()
                ]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [fetchBanks, fetchTransactions]);

    // Статистика
    const totalAmount = banks.reduce(
        (sum, bank) => sum + bank.currentAmount,
        0
    );

    const totalTarget = banks.reduce(
        (sum, bank) => sum + bank.targetAmount,
        0
    );

    const progress = totalTarget > 0
        ? Math.min((totalAmount / totalTarget) * 100, 100)
        : 0;

    const stats = [
        {
            title: 'Копилок',
            value: banks.length,
            suffix: '',
            icon: <WalletOutlined />
        },
        {
            title: 'Накоплено',
            value: formatMoney(totalAmount),
            suffix: '₽',
            icon: <DollarOutlined />
        },
        {
            title: 'Общая цель',
            value: formatMoney(totalTarget),
            suffix: '₽',
            icon: <FlagOutlined />
        },
        {
            title: 'Прогресс',
            value: progress.toFixed(1),
            suffix: '%',
            icon: <RiseOutlined />
        }
    ];

    // Фильтрация истории
    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(item => {
                const matchesType =
                    historyFilter === 'all' ||
                    item.type === historyFilter;

                const matchesBank =
                    selectedBank === 'all' ||
                    item.piggyBankId === selectedBank;

                return matchesType && matchesBank;
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            );
    }, [transactions, historyFilter, selectedBank]);

    const getBankName = (id) =>
        banks.find(bank => bank._id === id)?.name || 'Удалённая копилка';

    // Создание / редактирование копилки
    const openBankModal = (bank = null) => {
        setEditingBank(bank);

        setBankForm({
            name: bank?.name || '',
            targetAmount: bank?.targetAmount || null,
            deadline: bank?.deadline ? dayjs(bank.deadline) : null
        });

        setBankModalOpen(true);
    };

    const saveBank = async () => {
        if (!bankForm.name.trim()) {
            message.warning('Введите название копилки');
            return;
        }

        if (!bankForm.targetAmount || bankForm.targetAmount <= 0) {
            message.warning('Укажите целевую сумму');
            return;
        }

        const data = {
            name: bankForm.name.trim(),
            targetAmount: bankForm.targetAmount,
            deadline: bankForm.deadline
                ? bankForm.deadline.format('YYYY-MM-DD')
                : null
        };

        setSaving(true);

        try {
            if (editingBank) {
                await axios.put(`${API_URL}/${editingBank._id}`, data);
                message.success('Копилка обновлена');
            } else {
                await axios.post(`${API_URL}/`, data);
                message.success('Копилка создана');
            }

            await fetchBanks();
            setBankModalOpen(false);

        } catch (error) {
            message.error(
                error.response?.data?.message || 'Не удалось сохранить копилку'
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteBank = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);

            setBanks(prev => prev.filter(bank => bank._id !== id));

            if (selectedBank === id) {
                setSelectedBank('all');
            }

            await fetchTransactions();

            message.success('Копилка удалена');

        } catch (error) {
            message.error(
                error.response?.data?.message || 'Не удалось удалить копилку'
            );
        }
    };

    const archiveBank = async (id) => {
        try {
            await axios.patch(`${API_URL}/${id}/archive`);

            setBanks(prev => prev.filter(bank => bank._id !== id));

            if (selectedBank === id) {
                setSelectedBank('all');
            }

            message.success('Копилка перемещена в архив');

        } catch (error) {
            message.error(
                error.response?.data?.message || 'Не удалось архивировать копилку'
            );
        }
    };

    // Пополнение / снятие
    const openTransactionModal = (bank, type) => {
        setTransactionBank(bank);
        setTransactionType(type);

        setTransactionForm({
            amount: null,
            comment: ''
        });

        setTransactionModalOpen(true);
    };

    const saveTransaction = async () => {
        const amount = Number(transactionForm.amount);

        if (!amount || amount <= 0) {
            message.warning('Укажите сумму операции');
            return;
        }

        if (!transactionBank) return;

        if (
            transactionType === 'withdrawal' &&
            amount > transactionBank.currentAmount
        ) {
            message.warning('Недостаточно средств в копилке');
            return;
        }

        const data = {
            type: transactionType,
            amount,
            comment: transactionForm.comment.trim()
        };

        setSaving(true);

        try {
            await axios.post(
                `${API_URL}/${transactionBank._id}/transactions`,
                data
            );

            await Promise.all([
                fetchBanks(),
                fetchTransactions()
            ]);

            setTransactionModalOpen(false);

            message.success(
                transactionType === 'deposit'
                    ? 'Копилка пополнена'
                    : 'Деньги сняты'
            );

        } catch (error) {
            message.error(
                error.response?.data?.message || 'Не удалось выполнить операцию'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="pagePiggy">

            {/* Шапка */}
            <div className="pagePiggy-header">

                <div className="pagePiggy-heading">
                    <div className="pagePiggy-title">
                        <WalletOutlined />
                        <span>Мои копилки</span>
                    </div>

                    <div className="pagePiggy-subtitle">
                        Ставь цели, копи и достигай своих мечт
                    </div>
                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    onClick={() => openBankModal()}
                >
                    Добавить копилку
                </Button>

            </div>

            {/* Статистика */}
            <div className="headerPiggyBank-stats">

                {stats.map((item, index) => (
                    <Card
                        key={index}
                        className="headerPiggyBank-card"
                        bordered={false}
                    >
                        <div className="headerPiggyBank-card-content">

                            <div className="headerPiggyBank-card-icon">
                                {item.icon}
                            </div>

                            <div className="headerPiggyBank-card-info">
                                <span>{item.title}</span>
                                <strong>
                                    {item.value} {item.suffix}
                                </strong>
                            </div>

                        </div>
                    </Card>
                ))}

            </div>

            {/* Основная область */}
            <Spin spinning={loading}>
                <div className="pagePiggy-content">

                    {/* Копилки */}
                    <div className="pagePiggy-banks">

                        {banks.length > 0 ? (
                            banks.map(bank => {

                                const menuItems = [
                                    {
                                        key: 'deposit',
                                        label: 'Пополнить',
                                        icon: <ArrowDownOutlined />
                                    },
                                    {
                                        key: 'withdrawal',
                                        label: 'Снять деньги',
                                        icon: <ArrowUpOutlined />
                                    },
                                    {
                                        key: 'edit',
                                        label: 'Редактировать',
                                        icon: <EditOutlined />
                                    },
                                    {
                                        key: 'delete',
                                        label: 'Удалить',
                                        icon: <DeleteOutlined />,
                                        danger: true
                                    },
                                    {
                                        key: 'archive',
                                        label: 'Архивировать',
                                        icon: <CloseOutlined />
                                    },
                                ];

                                return (
                                    <Card
                                        key={bank._id}
                                        className="pagePiggy-bank-card"
                                        bordered={false}
                                    >
                                        <div className="pagePiggy-bank-heading">

                                            <strong>{bank.name}</strong>

                                            <Dropdown
                                                trigger={['click']}
                                                menu={{
                                                    items: menuItems,
                                                    onClick: ({ key }) => {
                                                        if (key === 'deposit') {
                                                            openTransactionModal(bank, 'deposit');
                                                        }

                                                        if (key === 'withdrawal') {
                                                            openTransactionModal(bank, 'withdrawal');
                                                        }

                                                        if (key === 'edit') {
                                                            openBankModal(bank);
                                                        }

                                                        if (key === 'delete') {
                                                            deleteBank(bank._id);
                                                        }

                                                        if (key === 'archive') {
                                                            archiveBank(bank._id);
                                                        }
                                                    }
                                                }}
                                            >
                                                <Button
                                                    type="text"
                                                    icon={<MoreOutlined />}
                                                />
                                            </Dropdown>

                                        </div>

                                        <PiggyBank
                                            amount={bank.currentAmount}
                                            target={bank.targetAmount}
                                            currency="₽"
                                            className="pagePiggy-bank-visual"
                                        />

                                        <div className="pagePiggy-bank-footer">

                                            <div className="pagePiggy-bank-deadline">
                                                <ClockCircleOutlined />

                                                {bank.deadline
                                                    ? `До ${dayjs(bank.deadline).format('DD.MM.YYYY')}`
                                                    : 'Срок не установлен'
                                                }
                                            </div>

                                            <Button
                                                type="text"
                                                icon={<ArrowDownOutlined />}
                                                onClick={() =>
                                                    openTransactionModal(bank, 'deposit')
                                                }
                                            >
                                                Пополнить
                                            </Button>

                                        </div>

                                    </Card>
                                );
                            })
                        ) : (
                            <div className="pagePiggy-empty">
                                <Empty description="У тебя пока нет копилок" />

                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() => openBankModal()}
                                >
                                    Создать копилку
                                </Button>
                            </div>
                        )}

                        {/* Добавление */}
                        <button
                            className="pagePiggy-add-card"
                            onClick={() => openBankModal()}
                        >
                            <div className="pagePiggy-add-icon">
                                <PlusOutlined />
                            </div>

                            <strong>Добавить копилку</strong>

                            <span>
                                Поставь новую цель
                                <br />
                                и начни копить
                            </span>
                        </button>

                    </div>

                    {/* История операций */}
                    <Card
                        className="pagePiggy-history"
                        bordered={false}
                    >

                        <div className="pagePiggy-history-heading">

                            <div>
                                <HistoryOutlined />
                                <strong>История операций</strong>
                            </div>

                            <span className="pagePiggy-history-count">
                                {filteredTransactions.length}
                            </span>

                        </div>

                        {/* Фильтры */}
                        <div className="pagePiggy-history-filters">

                            <Select
                                value={historyFilter}
                                onChange={setHistoryFilter}
                                options={[
                                    { value: 'all', label: 'Все операции' },
                                    { value: 'deposit', label: 'Пополнения' },
                                    { value: 'withdrawal', label: 'Снятия' }
                                ]}
                            />

                            <Select
                                value={selectedBank}
                                onChange={setSelectedBank}
                                options={[
                                    { value: 'all', label: 'Все копилки' },
                                    ...banks.map(bank => ({
                                        value: bank._id,
                                        label: bank.name
                                    }))
                                ]}
                            />

                        </div>

                        {/* Список */}
                        <div className="pagePiggy-history-list">

                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map(item => {
                                    const isDeposit = item.type === 'deposit';

                                    return (
                                        <div
                                            className="pagePiggy-transaction"
                                            key={item._id}
                                        >

                                            <div className={[
                                                'pagePiggy-transaction-icon',
                                                isDeposit
                                                    ? 'is-deposit'
                                                    : 'is-withdrawal'
                                            ].join(' ')}>
                                                {isDeposit
                                                    ? <ArrowDownOutlined />
                                                    : <ArrowUpOutlined />
                                                }
                                            </div>

                                            <div className="pagePiggy-transaction-info">

                                                <strong>
                                                    {isDeposit
                                                        ? 'Пополнение'
                                                        : 'Снятие'
                                                    } — {getBankName(item.piggyBankId)}
                                                </strong>

                                                <span>
                                                    {dayjs(item.createdAt).format(
                                                        'DD.MM.YYYY • HH:mm'
                                                    )}
                                                </span>

                                                {item.comment && (
                                                    <small>{item.comment}</small>
                                                )}

                                            </div>

                                            <strong className={[
                                                'pagePiggy-transaction-amount',
                                                isDeposit
                                                    ? 'is-deposit'
                                                    : 'is-withdrawal'
                                            ].join(' ')}>
                                                {isDeposit ? '+' : '−'}
                                                {formatMoney(item.amount)} ₽
                                            </strong>

                                        </div>
                                    );
                                })
                            ) : (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="Операций пока нет"
                                />
                            )}

                        </div>

                    </Card>

                </div>
            </Spin>

            {/* Модалка копилки */}
            <Modal
                title={editingBank ? 'Редактирование копилки' : 'Новая копилка'}
                open={bankModalOpen}
                onCancel={() => setBankModalOpen(false)}
                onOk={saveBank}
                okText="Сохранить"
                cancelText="Отмена"
                confirmLoading={saving}
                destroyOnHidden
                className="pagePiggy-modal"
            >

                <div className="pagePiggy-form">

                    <label>Название копилки</label>

                    <Input
                        placeholder="Например, На отпуск"
                        value={bankForm.name}
                        onChange={e =>
                            setBankForm(prev => ({
                                ...prev,
                                name: e.target.value
                            }))
                        }
                        maxLength={100}
                    />

                    <label>Целевая сумма</label>

                    <InputNumber
                        className="pagePiggy-number-input"
                        placeholder="100 000"
                        min={1}
                        precision={2}
                        addonAfter="₽"
                        value={bankForm.targetAmount}
                        onChange={value =>
                            setBankForm(prev => ({
                                ...prev,
                                targetAmount: value
                            }))
                        }
                    />

                    <label>Дата достижения цели</label>

                    <DatePicker
                        className="pagePiggy-number-input"
                        placeholder="Выбрать дату"
                        format="DD.MM.YYYY"
                        value={bankForm.deadline}
                        onChange={value =>
                            setBankForm(prev => ({
                                ...prev,
                                deadline: value
                            }))
                        }
                    />

                </div>

            </Modal>

            {/* Модалка операции */}
            <Modal
                title={
                    transactionType === 'deposit'
                        ? 'Пополнение копилки'
                        : 'Снятие денег'
                }
                open={transactionModalOpen}
                onCancel={() => setTransactionModalOpen(false)}
                onOk={saveTransaction}
                okText="Подтвердить"
                cancelText="Отмена"
                confirmLoading={saving}
                destroyOnHidden
                className="pagePiggy-modal"
            >

                <div className="pagePiggy-form">

                    <label>Копилка</label>

                    <Input
                        value={transactionBank?.name || ''}
                        disabled
                    />

                    <label>Сумма операции</label>

                    <InputNumber
                        className="pagePiggy-number-input"
                        placeholder="Введите сумму"
                        min={0.01}
                        precision={2}
                        addonAfter="₽"
                        value={transactionForm.amount}
                        onChange={value =>
                            setTransactionForm(prev => ({
                                ...prev,
                                amount: value
                            }))
                        }
                    />

                    {transactionType === 'withdrawal' && transactionBank && (
                        <div className="pagePiggy-available">
                            Доступно: {formatMoney(transactionBank.currentAmount)} ₽
                        </div>
                    )}

                    <label>Комментарий</label>

                    <Input.TextArea
                        placeholder="Например, отложил с зарплаты"
                        rows={3}
                        maxLength={500}
                        value={transactionForm.comment}
                        onChange={e =>
                            setTransactionForm(prev => ({
                                ...prev,
                                comment: e.target.value
                            }))
                        }
                    />

                </div>

            </Modal>

        </div>
    );
};

export default PagePiggy;
