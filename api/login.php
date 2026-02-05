<?php
include_once 'headers.php';
include_once 'config.php';

$data = json_decode(file_get_contents("php://input"));

if(!empty($data->email) && !empty($data->password)){
    $sql = "SELECT id, password_hash, is_verified FROM users WHERE email = :email";
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();

    if($stmt->rowCount() > 0){
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if(password_verify($data->password, $row['password_hash'])){
            if($row['is_verified'] == 1){
                // In a real app, generate a JWT token here
                echo json_encode(array(
                    "message" => "Login successful.",
                    "user_id" => $row['id']
                ));
            } else {
                http_response_code(401);
                echo json_encode(array("message" => "Account not verified."));
            }
        } else {
            http_response_code(401);
            echo json_encode(array("message" => "Invalid password."));
        }
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "User not found."));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data."));
}
?>