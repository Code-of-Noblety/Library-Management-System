-- phpMyAdmin SQL Dump
-- version 5.2.3-2.fc44
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Nov 30, 2026 at 02:52 PM
-- Server version: 8.4.13
-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `Library_Management_System`
--

-- --------------------------------------------------------

--
-- Table structure for table `AUTHORS`
--

CREATE TABLE `AUTHORS` (
  `authorID` int UNSIGNED NOT NULL,
  `FirstName` varchar(255) NOT NULL,
  `MiddleName` varchar(255) DEFAULT NULL,
  `LastName` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `BOOKS`
--

CREATE TABLE `BOOKS` (
  `bookID` int UNSIGNED NOT NULL,
  `Title` varchar(255) NOT NULL,
  `ISBN` varchar(50) NOT NULL,
  `PublicationYear` smallint UNSIGNED NOT NULL,
  `Edition` varchar(50) DEFAULT NULL,
  `CoverimageUrl` varchar(255) DEFAULT NULL,
  `publisherID` int UNSIGNED NOT NULL,
  `genreID` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `BOOK_AUTHORS`
--

CREATE TABLE `BOOK_AUTHORS` (
  `bookID` int UNSIGNED NOT NULL,
  `authorID` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `BOOK_COPIES`
--

CREATE TABLE `BOOK_COPIES` (
  `copyID` int UNSIGNED NOT NULL,
  `bookID` int UNSIGNED NOT NULL,
  `Status` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `BORROW_TRANSACTIONS`
--

CREATE TABLE `BORROW_TRANSACTIONS` (
  `transactionID` int UNSIGNED NOT NULL,
  `copyID` int UNSIGNED NOT NULL,
  `studentID` int UNSIGNED NOT NULL,
  `BorrowDate` date NOT NULL,
  `DueDate` date NOT NULL,
  `ReturnDate` date DEFAULT NULL,
  `Status` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `FINES`
--

CREATE TABLE `FINES` (
  `fineID` int UNSIGNED NOT NULL,
  `transactionID` int UNSIGNED NOT NULL,
  `Amount` decimal(10,2) NOT NULL,
  `PaymentStatus` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `GENRE`
--

CREATE TABLE `GENRE` (
  `genreID` int UNSIGNED NOT NULL,
  `GenreName` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `LIBRARIAN`
--

CREATE TABLE `LIBRARIAN` (
  `librarianID` int UNSIGNED NOT NULL,
  `Fullname` varchar(100) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `Password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `LIBRARY_VISITS`
--

CREATE TABLE `LIBRARY_VISITS` (
  `visitID` int UNSIGNED NOT NULL,
  `studentID` int UNSIGNED NOT NULL,
  `VisitDate` date NOT NULL,
  `Timein` time NOT NULL,
  `Timeout` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `PROGRAM`
--

CREATE TABLE `PROGRAM` (
  `programID` int UNSIGNED NOT NULL,
  `ProgramName` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `PUBLISHER`
--

CREATE TABLE `PUBLISHER` (
  `publisherID` int UNSIGNED NOT NULL,
  `PublisherName` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `STUDENT`
--

CREATE TABLE `STUDENT` (
  `studentID` int UNSIGNED NOT NULL,
  `studentNumber` varchar(30) NOT NULL,
  `FirstName` varchar(255) NOT NULL,
  `MiddleName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `LastName` varchar(255) NOT NULL,
  `programID` int UNSIGNED NOT NULL,
  `year_and_section` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `AUTHORS`
--
ALTER TABLE `AUTHORS`
  ADD PRIMARY KEY (`authorID`);

--
-- Indexes for table `BOOKS`
--
ALTER TABLE `BOOKS`
  ADD PRIMARY KEY (`bookID`),
  ADD UNIQUE KEY `ISBN` (`ISBN`),
  ADD KEY `publisherID` (`publisherID`),
  ADD KEY `genreID` (`genreID`);

--
-- Indexes for table `BOOK_AUTHORS`
--
ALTER TABLE `BOOK_AUTHORS`
  ADD PRIMARY KEY (`bookID`,`authorID`),
  ADD KEY `authorID` (`authorID`);

--
-- Indexes for table `BOOK_COPIES`
--
ALTER TABLE `BOOK_COPIES`
  ADD PRIMARY KEY (`copyID`),
  ADD KEY `bookID` (`bookID`);

--
-- Indexes for table `BORROW_TRANSACTIONS`
--
ALTER TABLE `BORROW_TRANSACTIONS`
  ADD PRIMARY KEY (`transactionID`),
  ADD KEY `copyID` (`copyID`),
  ADD KEY `studentID` (`studentID`);

--
-- Indexes for table `FINES`
--
ALTER TABLE `FINES`
  ADD PRIMARY KEY (`fineID`),
  ADD KEY `transactionID` (`transactionID`);

--
-- Indexes for table `GENRE`
--
ALTER TABLE `GENRE`
  ADD PRIMARY KEY (`genreID`);

--
-- Indexes for table `LIBRARIAN`
--
ALTER TABLE `LIBRARIAN`
  ADD PRIMARY KEY (`librarianID`),
  ADD UNIQUE KEY `Username` (`Username`);

--
-- Indexes for table `LIBRARY_VISITS`
--
ALTER TABLE `LIBRARY_VISITS`
  ADD PRIMARY KEY (`visitID`),
  ADD KEY `studentID` (`studentID`);

--
-- Indexes for table `PROGRAM`
--
ALTER TABLE `PROGRAM`
  ADD PRIMARY KEY (`programID`);

--
-- Indexes for table `PUBLISHER`
--
ALTER TABLE `PUBLISHER`
  ADD PRIMARY KEY (`publisherID`);

--
-- Indexes for table `STUDENT`
--
ALTER TABLE `STUDENT`
  ADD PRIMARY KEY (`studentID`),
  ADD UNIQUE KEY `studentNumber` (`studentNumber`),
  ADD KEY `programID` (`programID`),
  ADD KEY `sectionID` (`year_and_section`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `AUTHORS`
--
ALTER TABLE `AUTHORS`
  MODIFY `authorID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `BOOKS`
--
ALTER TABLE `BOOKS`
  MODIFY `bookID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `BOOK_COPIES`
--
ALTER TABLE `BOOK_COPIES`
  MODIFY `copyID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `BORROW_TRANSACTIONS`
--
ALTER TABLE `BORROW_TRANSACTIONS`
  MODIFY `transactionID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `FINES`
--
ALTER TABLE `FINES`
  MODIFY `fineID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `GENRE`
--
ALTER TABLE `GENRE`
  MODIFY `genreID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `LIBRARIAN`
--
ALTER TABLE `LIBRARIAN`
  MODIFY `librarianID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `LIBRARY_VISITS`
--
ALTER TABLE `LIBRARY_VISITS`
  MODIFY `visitID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `PROGRAM`
--
ALTER TABLE `PROGRAM`
  MODIFY `programID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `PUBLISHER`
--
ALTER TABLE `PUBLISHER`
  MODIFY `publisherID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `STUDENT`
--
ALTER TABLE `STUDENT`
  MODIFY `studentID` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `BOOKS`
--
ALTER TABLE `BOOKS`
  ADD CONSTRAINT `BOOKS_ibfk_1` FOREIGN KEY (`publisherID`) REFERENCES `PUBLISHER` (`publisherID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT `BOOKS_ibfk_2` FOREIGN KEY (`genreID`) REFERENCES `GENRE` (`genreID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `BOOK_AUTHORS`
--
ALTER TABLE `BOOK_AUTHORS`
  ADD CONSTRAINT `BOOK_AUTHORS_ibfk_1` FOREIGN KEY (`bookID`) REFERENCES `BOOKS` (`bookID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT `BOOK_AUTHORS_ibfk_2` FOREIGN KEY (`authorID`) REFERENCES `AUTHORS` (`authorID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `BOOK_COPIES`
--
ALTER TABLE `BOOK_COPIES`
  ADD CONSTRAINT `BOOK_COPIES_ibfk_1` FOREIGN KEY (`bookID`) REFERENCES `BOOKS` (`bookID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `BORROW_TRANSACTIONS`
--
ALTER TABLE `BORROW_TRANSACTIONS`
  ADD CONSTRAINT `BORROW_TRANSACTIONS_ibfk_1` FOREIGN KEY (`copyID`) REFERENCES `BOOK_COPIES` (`copyID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT `BORROW_TRANSACTIONS_ibfk_2` FOREIGN KEY (`studentID`) REFERENCES `STUDENT` (`studentID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `FINES`
--
ALTER TABLE `FINES`
  ADD CONSTRAINT `FINES_ibfk_1` FOREIGN KEY (`transactionID`) REFERENCES `BORROW_TRANSACTIONS` (`transactionID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `LIBRARY_VISITS`
--
ALTER TABLE `LIBRARY_VISITS`
  ADD CONSTRAINT `LIBRARY_VISITS_ibfk_1` FOREIGN KEY (`studentID`) REFERENCES `STUDENT` (`studentID`) ON DELETE RESTRICT ON UPDATE RESTRICT;

--
-- Constraints for table `STUDENT`
--
ALTER TABLE `STUDENT`
  ADD CONSTRAINT `STUDENT_ibfk_1` FOREIGN KEY (`programID`) REFERENCES `PROGRAM` (`programID`) ON DELETE RESTRICT ON UPDATE RESTRICT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;