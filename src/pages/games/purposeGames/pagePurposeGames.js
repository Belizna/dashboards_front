import React, { useEffect, useState } from 'react';
import { DeleteOutlined, SearchOutlined, TrophyOutlined, CalendarTwoTone, CheckCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Typography, Select, Card, Progress, Empty, Button, Tag, Modal, Input } from 'antd';
import axios from 'axios';

const { Title, Text } = Typography;

const months = [
    'Январь', 'Февраль', 'Март',
    'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь',
    'Октябрь', 'Ноябрь', 'Декабрь'
];



export default function PagePurposeGames({ year }) {

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const [countSave, setCountSave] = useState(0);
    const [selectedYear, setSelectedYear] = useState(year);

    useEffect(() => {
        axios.get(`${process.env.REACT_APP_API_URL}/purposegames/${selectedYear}`)
            .then((res) => [setDataFilter(res.data.libraryGames),
            setDataStatic(res.data.purposeGames),
            setData(res.data.data)])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [countSave, selectedYear])

    const [dataFilter, setDataFilter] = useState([]);
    const [planData, setDataStatic] = useState([]);
    const [data, setData] = useState({});

    const addGamesToPlan = async (games) => {

        const newGames = {
            game_name: games.game_name,
            compilation: games.compilation,
            id_games: games._id,
            year_games: String(selectedYear),
            month: selectedMonth,
            status: 'planned',
            read_date: ''
        };

        await axios.post(`${process.env.REACT_APP_API_URL}/purposegames/add/`, newGames)
        setCountSave(countSave + 1)

        setModalVisible(false);
    };

    const deleteGames = async (gameId) => {

        await axios.delete(`${process.env.REACT_APP_API_URL}/purposegames/delete/${gameId}`)
        setCountSave(countSave + 1)
    };

    const filteredGames = (dataFilter || []).filter(games =>
        games.game_name?.toLowerCase().includes(searchValue.toLowerCase()) ||
        games.compilation?.toLowerCase().includes(searchValue.toLowerCase())
    );

    const openAddGamesModal = (monthIndex) => {
        setSelectedMonth(monthIndex);
        setSearchValue('');
        setModalVisible(true);
    };

    return (
        <>

            <div className="headerPurposeBooks">
                <div className="titlePurposeBooks">
                    <TrophyOutlined />
                    <Title level={3}>План игр</Title>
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
                            <Text>Пройдено</Text>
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

                    const monthGames = planData.filter(
                        games => games.month === index
                    );

                    return (
                        <Card
                            key={index}
                            title={month}
                            extra={
                                <Button
                                    type="text"
                                    icon={<PlusOutlined />}
                                    onClick={() => openAddGamesModal(index)}
                                />
                            }
                            className="reading-month-card"
                        >
                            {monthGames.length > 0 ? (
                                monthGames.map(games => (
                                    <div
                                        key={games._id}
                                        className="reading-book"
                                    >
                                        <div>
                                            <div className="reading-book-name">
                                                {games.game_name}
                                            </div>

                                            <div className="reading-book-author">
                                                {games.compilation}
                                            </div>
                                        </div>

                                        <div className="reading-book-info">
                                            <Tag color={
                                                games.status === 'completed'
                                                    ? 'green'
                                                    : games.status === 'reading'
                                                        ? 'blue'
                                                        : 'default'
                                            }>
                                                {games.status === 'completed'
                                                    ? 'Пройдена'
                                                    : games.status === 'reading'
                                                        ? 'Читаю'
                                                        : 'Запланирована'}
                                            </Tag>

                                            {games.read_date ? (
                                                <span>{games.read_date}</span>
                                            ) : (
                                                <span style={{ color: '#888' }}>Не прочитана</span>
                                            )}
                                        </div>

                                        <Button
                                            type="text"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => deleteGames(games._id)}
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

                        {filteredGames.length > 0 ? (
                            filteredGames.map(games => {

                                const alreadyAdded = planData.some(
                                    item => item.id_games === games.id_games
                                );

                                return (
                                    <div
                                        key={games._id}
                                        className="reading-modal-book"
                                    >
                                        <div className="reading-modal-book-info">
                                            <div className="reading-book-name">
                                                {games.game_name}
                                            </div>

                                            <div className="reading-book-author">
                                                {games.compilation}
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
                                                onClick={() => addGamesToPlan(games)}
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
