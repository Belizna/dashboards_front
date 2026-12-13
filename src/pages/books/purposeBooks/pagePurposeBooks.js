import React, { useEffect, useState } from 'react';
import { DeleteOutlined, SearchOutlined, ReadOutlined, CalendarTwoTone, CheckCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Typography, Select, Card, Progress, Empty, Button, Tag, Modal, Input } from 'antd';
import axios from 'axios';
import './ReadingPlanner.css';

const { Title, Text } = Typography;

const months = [
    'Январь', 'Февраль', 'Март',
    'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь',
    'Октябрь', 'Ноябрь', 'Декабрь'
];



export default function PagePurposeBooks({ year }) {

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const [countSave, setCountSave] = useState(0);
    const [selectedYear, setSelectedYear] = useState(year);

    useEffect(() => {
        axios.get(`${process.env.REACT_APP_API_URL}/purposebooks/${selectedYear}`)
            .then((res) => [setDataFilter(res.data.write_books),
            setDataStatic(res.data.purposeBooks),
            setData(res.data.data)])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [countSave, selectedYear])

    const [dataFilter, setDataFilter] = useState([]);
    const [planData, setDataStatic] = useState([]);
    const [data, setData] = useState({});

    const addBookToPlan = async (book) => {

        const newBook = {
            book_name: book.book_name,
            author: book.author,
            id_books: book._id,
            year_books: String(selectedYear),
            month: selectedMonth,
            status: 'planned',
            read_date: ''
        };

        await axios.post(`${process.env.REACT_APP_API_URL}/purposebooks/add/`, newBook)
        setCountSave(countSave + 1)

        setModalVisible(false);
    };

    const deleteBook = async (bookId) => {

        await axios.delete(`${process.env.REACT_APP_API_URL}/purposebooks/delete/${bookId}`)
        setCountSave(countSave + 1)
    };

    const filteredBooks = (dataFilter || []).filter(book =>
        book.book_name?.toLowerCase().includes(searchValue.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchValue.toLowerCase())
    );

    const openAddBookModal = (monthIndex) => {
        setSelectedMonth(monthIndex);
        setSearchValue('');
        setModalVisible(true);
    };

    return (
        <>

            <div className="headerPurposeBooks">
                <div className="titlePurposeBooks">
                    <ReadOutlined />
                    <Title level={3}>План чтения</Title>
                </div>

                <Select
                    className="yearPurposeBooks"
                    value={selectedYear}
                    onChange={setSelectedYear}
                    options={[
                        { value: '2026', label: '2026 г.' },
                        { value: '2027', label: '2027 г.' },
                        { value: '2028', label: '2028 г.' },
                    ]}
                />
            </div>

            <div className="divPurpose" />

            <div className="staticPurposeBooks">

                <Card className="statPurposeCard">
                    <div className="cardPurposeBooks">
                        <CalendarTwoTone
                            style={{ fontSize: 60, color: '#5674ec' }}
                        />

                        <div className="cardTextPurpose">
                            <Title level={2}>{data.planned}</Title>
                            <Text>Запланировано</Text>
                        </div>
                    </div>
                </Card>

                <Card className="statPurposeCard">
                    <div className="cardPurposeBooks">
                        <CheckCircleOutlined
                            style={{ fontSize: 60, color: '#3ff187' }}
                        />

                        <div className="cardTextPurpose">
                            <Title level={2}>{data.completed}</Title>
                            <Text>Прочитано</Text>
                        </div>
                    </div>
                </Card>

                <Card className="statPurposeCard">
                    <div className="cardPurposeBooks">
                        <Progress
                            type="circle"
                            percent={data.percent}
                            size={60}
                        />

                        <div className="cardTextPurpose">
                            <Title level={2}>{data.percent} %</Title>
                            <Text>Прогресс</Text>
                        </div>
                    </div>
                </Card>

            </div>

            <div className="divPurpose" />


            <div className="reading-months">
                {months.map((month, index) => {

                    const monthBooks = planData.filter(
                        book => book.month === index
                    );

                    return (
                        <Card
                            key={index}
                            title={month}
                            extra={
                                <Button
                                    type="text"
                                    icon={<PlusOutlined />}
                                    onClick={() => openAddBookModal(index)}
                                />
                            }
                            className="reading-month-card"
                        >
                            {monthBooks.length > 0 ? (
                                monthBooks.map(book => (
                                    <div
                                        key={book._id}
                                        className="reading-book"
                                    >
                                        <div>
                                            <div className="reading-book-name">
                                                {book.book_name}
                                            </div>

                                            <div className="reading-book-author">
                                                {book.author}
                                            </div>
                                        </div>

                                        <div className="reading-book-info">
                                            <Tag color={
                                                book.status === 'completed'
                                                    ? 'green'
                                                    : book.status === 'reading'
                                                        ? 'blue'
                                                        : 'default'
                                            }>
                                                {book.status === 'completed'
                                                    ? 'Прочитана'
                                                    : book.status === 'reading'
                                                        ? 'Читаю'
                                                        : 'Запланирована'}
                                            </Tag>

                                            {book.read_date ? (
                                                <span>{book.read_date}</span>
                                            ) : (
                                                <span style={{ color: '#888' }}>Не прочитана</span>
                                            )}
                                        </div>

                                        <Button
                                            type="text"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => deleteBook(book._id)}
                                        />
                                    </div>
                                ))
                            ) : (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="Нет книг"
                                />
                            )}
                        </Card>
                    );
                })}
            </div>

            <div className="divPurpose" />

            <Modal
                title="Добавить книгу"
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                footer={null}
                width={600}
                centered
                className="reading-modal"
            >
                <div className="reading-modal-content">

                    <Input
                        prefix={<SearchOutlined />}
                        placeholder="Поиск по названию или автору..."
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        size="large"
                    />

                    <div className="reading-modal-list">

                        {filteredBooks.length > 0 ? (
                            filteredBooks.map(book => {

                                const alreadyAdded = planData.some(
                                    item => item.id_books === book.id_books
                                );

                                return (
                                    <div
                                        key={book._id}
                                        className="reading-modal-book"
                                    >
                                        <div className="reading-modal-book-info">
                                            <div className="reading-book-name">
                                                {book.book_name}
                                            </div>

                                            <div className="reading-book-author">
                                                {book.author}
                                            </div>
                                        </div>

                                        {alreadyAdded ? (
                                            <Tag color="success">
                                                Уже добавлена
                                            </Tag>
                                        ) : (
                                            <Button
                                                type="primary"
                                                icon={<PlusOutlined />}
                                                onClick={() => addBookToPlan(book)}
                                            >
                                                Добавить
                                            </Button>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <Empty
                                description="Книги не найдены"
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                            />
                        )}

                    </div>
                </div>
            </Modal>
        </>
    )
}
